# Meridian NGFW

**Enterprise Firewall Security Assessment & Interactive Simulation Platform**

**Mohammed Aleem Hasan** · Network security portfolio · Three manufacturing sites · Remote vendor access · Synthetic case study

At Meridian Works, a fictional manufacturer, a guest network can reach payroll even though the policy list contains an explicit deny. The first matching rule explains why. This project traces that failure, narrows vendor access and tests the candidate policy against 102 business requirements.

[Open the assessment](Firewall-Assessment.pdf) · [Simulator file](Dashboard.html) · [Inspect the register](evidence/register.csv) · [Read the method](docs/Method.md)

![Five practice labs in the Meridian console](assets/Practice-Labs.png)

[Console guide](docs/Console.md) · [Policy table](assets/Firewall-Policy.png) · [Edit and preview](assets/Policy-Editor.png)

| Measure | Baseline | Candidate |
|---|---:|---:|
| Ordered policies | 111 | 103 |
| Required combinations permitted | 102 / 102 | 102 / 102 |
| Additional combinations permitted | 162 | 0 |
| Rules that never win | 4 | 0 |
| Permit rules without logging | 1 | 0 |

**Scope:** 2,800 modeled connections per version. Zero remaining mismatches applies only to the named objects. The 162 combinations count potential access paths. No live packets or incidents were observed.

## Reproduce the payroll issue

Download **Dashboard.html** using GitHub's download button, then open the saved file in a browser. The file runs offline. The first exercise in **Practice Labs** starts on **UDR-Guest → Payroll → HTTPS**.

1. Click **Remove P001**. Check that the winning rule changes from P001 to P002 and that Web and GuestDNS still pass.
2. Select **Undo**, then **Move P002 above P001**. The same payroll deny wins, but ten other internal targets remain exposed.
3. Select **Remove P001** and open **View in Firewall Policy**. The active list now contains 110 policies. P002 still protects Payroll.

All five exercises share one working configuration. Changes propagate to Firewall Policy, Policy Lookup, the dashboard and Change History. Local saving depends on browser storage. Use **Backup** before moving the file. The original and candidate files remain fixed for independent comparison.

| Step | Baseline | Proposed change |
|---|---|---|
| First match | P001 allows HTTPS to every internal destination | P001 removed |
| Explicit deny | P002 skipped | P002 wins |
| Business continuity | Guest web and DNS allowed | Both still allowed |

Moving the payroll deny earlier would leave ten other internal HTTPS targets exposed. Removing the guest exception addresses all eleven while retaining the intended external services.

## Logical architecture

<img src="assets/architecture.png" alt="Three locations and two VPN roles feed a logical policy boundary with internal and external resources" width="610">

## What the audit found

- **Vendor access** accounts for 109 of 162 extra permits. P200 already contains the required portal access. Removing P003 restores the narrower rule.
- **Finance logging** exposes a gap that decision testing misses. P112 needs the same permit with logging enabled.
- **Policy hygiene** requires different responses. Keep the protective deny P002. Remove the duplicate P901. Retain P195 and P200 after removing their broader predecessors.

[Review all ten findings](evidence/register.csv) · [Inspect a rule's effective coverage](evidence/baseline-review.csv) · [See the change plan](docs/Changes.md)

## Evidence index

| Artifact | Purpose |
|---|---|
| [Business matrix](inputs/intent.csv) | Expected permits specified independently of rule order |
| [Original policies](inputs/baseline.csv) and [proposed policies](inputs/candidate.csv) | Ordered, vendor-neutral CSV snapshots |
| [Service catalog](inputs/services.csv) and [target inventory](inputs/destinations.csv) | Scope of the modeled connections |
| [Exceptions](evidence/exceptions.csv) | All 162 incorrect decisions with winning IDs |
| [Complete results](evidence/flow-tests.csv) | Expected action, matching rule and log setting per snapshot |
| [Candidate review](evidence/candidate-review.csv) | Post-change per-rule coverage |
| [Test procedure](docs/Validation.md) | Positive and negative examples, reproduction and limitations |
| [Five lab walkthroughs](docs/Reviewer.md) | Policy decisions, test cases and trade-offs |

## Rebuild and check

No installation is needed to explore the bundled evidence. Maintainers can rebuild the model with Python 3.10+ and cross-check the dashboard with Node.js 20+. Both use standard libraries only.

```sh
python tools/review.py
node tools/check-dashboard.cjs
```

The checks pin this case study's expected results. The generated HTML embeds the inputs. The report, diagrams and narrative are editorial snapshots and need a separate update if the fixture changes.

## Lab work and implementation

Mohammed Aleem Hasan completed five guided firewall review exercises in the simulator. The focus was on which rule wins, which access to remove, and which business services must keep working. [Read the five decisions](docs/Reviewer.md).

AI generated the scenario, software, reference policies, automated checks and supporting documents. The published results come from reproducible runs on the included fixtures. They describe a simulated network, with no connection to a live appliance.
