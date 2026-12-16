// Tests the same engine that ships inline in Dashboard.html. Node 20+.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const page = fs.readFileSync('Dashboard.html','utf8');
const D = JSON.parse(page.split('const D=')[1].split(';\n')[0]);
const engine = fs.readFileSync('tools/engine.js','utf8');
assert(page.includes(engine));
const M = new Function("D",engine+';return createModel(D)')(D);
const candidate=D.candidate.map(M.clean);
const rows=fs.readFileSync('evidence/flow-tests.csv','utf8').trim().split(/\r?\n/).slice(1);
const reference=M.review(candidate);
assert.equal(rows.length,2800);
for (const row of rows) {
  // Test fixture fields are plain identifiers without quotes or commas.
  const [s,d,v,expected,a,id,log,b,next,afterLog]=row.split(',');
  const f=[s,d,v];
  for (const [audit,expectedAction,rule,logging] of [[M.original,a,id,log],[reference,b,next,afterLog]]){
    const w=audit.get(f).winner;
    assert.deepEqual([w.action,w.id,w.logging],[expectedAction,rule==='Default'?'Implicit':rule,logging]);
    assert.equal(M.find(audit.list,f).id,w.id)
  }
  assert.equal(M.expected(f),expected);
  assert.equal(b,expected)
}
const grade=rules=>M.labs.map((_,i)=>M.progress(M.review(rules),i));
assert.deepEqual(grade(M.base).map(p=>p.fail),[11,109,1,32,10]);
assert.equal(grade(M.move(M.base,'P002',0))[0].fail,10);
assert.equal(grade(M.fix(M.base,'P001'))[0].done,true);
assert.equal(grade(M.fix(M.fix(M.base,'P003'),'P200'))[1].done,false);
let rules=M.base;
for(const [i,ids] of M.recommended.entries()){
  for(const id of ids)rules=M.fix(rules,id);
  assert.deepEqual(grade(rules).map(p=>p.done),M.labs.map((_,j)=>j<=i))
}
assert.deepEqual(rules,candidate);
assert.deepEqual(M.validate(JSON.parse(JSON.stringify(rules))),candidate);
assert.throws(()=>M.validate([...rules,rules[0]]));
assert.equal(M.review(rules).issues.length,0);
assert.equal(M.original.issues.length,163);
assert.equal(grade([...rules,M.base.find(r=>r.id==='P901')])[4].done,false);
console.log('PASS | 5600 decisions | 5 labs | reordering | regression | candidate equivalence | backup validation');

// Exercise the actual JSON writer and restore path without requiring a download.
const js=page.split('<script>')[1].split('</script>')[0];
const backup=js.slice(js.indexOf('function backupText()'),js.indexOf('let pending;'));
const restore=js.slice(js.indexOf('function restoreTextData('),js.indexOf("$('brand').innerHTML"));
const roundtrip=new Function('rules','M',`
 let pending;
 function confirmAction(){}
 function notify(s){throw Error(s)}
 ${backup}
 ${restore}
 restoreTextData(backupText());
 return pending;
`);
assert.deepEqual(roundtrip(M.base,M),M.base);
assert.deepEqual(roundtrip(candidate,M),candidate);
console.log('PASS | backup text round-trip | baseline and candidate');
