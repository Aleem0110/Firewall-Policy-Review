"""Offline, finite firewall policy model. Run with python tools/review.py."""
import csv
import itertools
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'evidence'
AS_OF = date(2026, 12, 16)


def read(stem):
    with (ROOT / 'inputs' / (stem + '.csv')).open(encoding='utf-8') as stream:
        return list(csv.DictReader(stream))


def write(stem, rows):
    with (OUT / (stem + '.csv')).open('w', newline='', encoding='utf-8') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def key(row):
    return row['source'], row['destination'], row['service']


def matches(rule, flow, zones):
    source, dest, service = flow
    return (rule['source'] == source and
            rule['destination'] in (dest, '@' + zones[dest], '*') and
            rule['service'] in (service, '*'))


def evaluate(rules, flows, zones, allowed):
    # A later rule can match a tuple but only the first rule decides it.
    decisions = {}
    stats = []
    seen = set()
    for rule in rules:
        pid = rule['id']
        require(pid not in seen and rule['action'] in ('ALLOW', 'DENY') and
                rule['logging'] in ('On', 'Off'), 'Invalid rule ' + pid)
        seen.add(pid)
        covered = {f for f in flows if matches(rule, f, zones)}
        require(covered, 'Unknown object or empty rule ' + pid)
        effective = covered.difference(decisions)
        earlier = sorted({decisions[f]['id'] for f in covered if f in decisions})
        signature = tuple(rule[k] for k in ('source','destination','service','action','logging','review_by'))
        duplicate = next((x['id'] for x in stats if tuple(x[k] for k in
                         ('source','destination','service','action','logging','review_by')) == signature), '')
        stale = rule['review_by'] != '-' and date.fromisoformat(rule['review_by']) < AS_OF
        for f in effective:
            decisions[f] = rule
        stats.append(dict(rule, matched=len(covered), wins=len(effective),
                          earlier=' '.join(earlier), duplicate_of=duplicate,
                          overdue='Yes' if stale else 'No',
                          excess=len(effective - allowed) if rule['action']=='ALLOW' else 0))
    return decisions, stats


def main():
    OUT.mkdir(exist_ok=True)
    zones = {r['destination']:r['zone'] for r in read('destinations')}
    services = [r['service'] for r in read('services')]
    sources = [s+'-'+r for s in ('UDR','AMD','JPR') for r in
               ('Office','Finance','Guest','Cameras','Support','Production')] + ['VPN-Vendor','VPN-Staff']
    flows = list(itertools.product(sources, zones, services))
    intent = read('intent')
    allowed = {key(r) for r in intent}
    require(len(allowed)==len(intent) and allowed.issubset(flows), 'Invalid intent matrix')
    require(len(set(flows))==len(flows)==2800, 'Unexpected universe')
    snapshots = {}
    outcomes = {}
    for stage in ('baseline','candidate'):
        decisions, stats = evaluate(read(stage), flows, zones, allowed)
        snapshots[stage] = stats
        outcomes[stage] = decisions
        write(stage+'-review',stats)

    tests = []
    default = dict(id='Default',action='DENY',logging='N/A')
    for flow in flows:
        row = dict(zip(('source','destination','service'),flow))
        row['expected'] = 'ALLOW' if flow in allowed else 'DENY'
        for stage, decisions in outcomes.items():
            winner = decisions.get(flow,default)
            row[stage] = winner['action']
            row[stage+'_id'] = winner['id']
            row[stage+'_log'] = winner['logging']
        tests.append(row)
    write('flow-tests',tests)
    gaps = [r for r in tests if r['baseline']!=r['expected']]
    write('exceptions',gaps)
    issues = read('findings')
    write('register',[dict(i,**{'excess_flows': next(r['excess'] for r in snapshots['baseline']
                                                    if r['id']==i['rule'])}) for i in issues])
    expected = {'P001':11,'P003':109,'P004':30,'P005':1,'P006':1,'P007':1,'P008':9}
    actual = {r['id']:r['excess'] for r in snapshots['baseline'] if r['excess']}
    require(actual==expected and len(gaps)==sum(expected.values()),'Baseline changed')
    require(all(r['candidate']==r['expected'] for r in tests),'Candidate violates intent')
    require(all(r['wins'] and not r['duplicate_of'] and r['overdue']=='No' and r['logging']=='On'
                for r in snapshots['candidate']), 'Candidate hygiene failure')
    require({r['id'] for r in snapshots['baseline'] if not r['wins']}==
            {'P002','P195','P200','P901'}, 'Shadow result changed')
    require({r['id'] for r in snapshots['baseline'] if r['logging']=='Off'}=={'P112'},'Log test')
    require({r['id'] for r in snapshots['baseline'] if r['duplicate_of']}=={'P901'},'Duplicate test')
    require({r['id'] for r in snapshots['baseline'] if r['overdue']=='Yes'}=={'P007'},'Date test')
    data = dict(**snapshots, ports=read('services'), sources=sources, zones=zones, services=services, issues=issues,
                intent=[key(r) for r in intent], count=len(flows), gaps=len(gaps))
    html = (ROOT/'tools/template.html').read_text(encoding='utf-8')
    (ROOT/'Dashboard.html').write_text(html.replace('/*ENGINE*/', (ROOT/'tools/engine.js').read_text(encoding='utf-8')).replace('/*DATA*/',json.dumps(data,separators=(',',':')).replace('<','\\u003c')),encoding='utf-8')
    print(f'PASS | {len(flows)} tuples | {len(gaps)} baseline mismatches | {len(allowed)} approved | 0 candidate mismatches')


if __name__ == '__main__':
    main()
