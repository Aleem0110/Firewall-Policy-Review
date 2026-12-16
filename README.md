# Meridian NGFW

**Enterprise Firewall Security Assessment & Interactive Simulation Platform**

[![Policy regression checks](https://github.com/Aleem0110/Meridian-NGFW-Simulator/actions/workflows/verify.yml/badge.svg)](https://github.com/Aleem0110/Meridian-NGFW-Simulator/actions/workflows/verify.yml)

[Read the assessment (PDF)](Firewall-Assessment.pdf) · [Download the offline simulator](https://github.com/Aleem0110/Meridian-NGFW-Simulator/raw/refs/heads/main/Dashboard.html) · [Review the five lab decisions](docs/Reviewer.md)

**Why could a guest reach Payroll when the firewall had an explicit deny rule?** At Meridian Works, a fictional manufacturer with three sites, a broader allow rule matched first. Moving the deny higher protected Payroll but left ten other internal destinations reachable.

The revised policy removed that broad grant. Across the full simulation, **excess permits fell from 162 to 0** while **all 102 required connections remained available**.

**My role · Mohammed Aleem Hasan**  
I completed five guided labs covering rule order, VPN access, logging, device isolation and policy cleanup. I used the simulator to check which rule handled a connection and whether a proposed change preserved business access. AI generated the simulator, scenario, reference policies, tests and documentation. The figures below come from automated comparisons of the two published configurations.

### Lab results · 5/5 passed

[![Mohammed Aleem Hasan’s simulator session showing all five labs passed, 103 active policies and 420 of 420 flow checks passed for Policy cleanup](assets/Labs-Completed.png)](assets/Labs-Completed.png)

*My completed session shows 103 active policies. In Lab 5 (Policy cleanup), all 420 flow checks passed. The revised policy blocks AMD-Office access to Payroll while keeping ERP available over HTTPS.*

[Practice console](assets/Practice-Labs.png) · [View the policy table](assets/Firewall-Policy.png) · [Preview a rule change](assets/Policy-Editor.png) · [Open the console guide](docs/Console.md)

## Assessment results

The audit compared each configuration with an independently defined [business access matrix](inputs/intent.csv). Each test represents one source profile, destination and service.

| Control | Original policy | Revised policy |
|---|---:|---:|
| Required connections allowed | 102 / 102 | 102 / 102 |
| Unapproved connections allowed | 162 | 0 |
| Rules that never matched first | 4 | 0 |
| Allow rules without logging | 1 | 0 |
| Total rules | 111 | 103 |

**Scope** · 20 source profiles × 14 destinations × 10 services = 2,800 combinations per configuration. The 162 excess permits represent potential access paths in a synthetic network. The simulator does not connect to a live firewall or capture traffic.

[Inspect all 162 exceptions](evidence/exceptions.csv) · [Compare 5,600 decisions](evidence/flow-tests.csv) · [Review the ten findings](evidence/register.csv)

## Trace the Payroll issue

Download [Dashboard.html](Dashboard.html) using GitHub’s **Download raw file** button and open the saved file in a browser. It runs offline without a server. In **Practice Labs**, open the first exercise and trace **UDR-Guest → Payroll → HTTPS**.

| Action | Winning rule | What the result tells you |
|---|---|---|
| Start with the original policy | P001 · Allow | The broad HTTPS grant takes precedence over the Payroll deny. |
| Select **Move P002 above P001** | P002 · Deny | Payroll is protected. P001 still allows HTTPS to ten other internal targets. |
| Select **Undo**, then **Remove P001** | P002 · Deny | All eleven internal HTTPS paths are blocked. Guest web and DNS still work through P117 and P116. |

Open **View in Firewall Policy** to confirm 110 rules remain after this single change. The full revised configuration has 103 rules after all five exercises. Each edit updates the policy list, lookup results and change history. [Backup and restore instructions](docs/Console.md) cover both JSON downloads and text export.

## Five policy decisions

| Lab | Decision | How to verify it |
|---|---|---|
| Guest isolation | Remove P001 and retain the Payroll deny. | Test internal HTTPS, external browsing and DNS separately. |
| Vendor VPN | Retire P003 and keep P200. This addresses 109 of the 162 excess permits. | Portal HTTPS still works. Files SMB and Payroll HTTPS are denied. |
| Finance logging | Enable logging on P112 without changing its action. | Confirm Finance can reach Payroll **and** the matching rule has logging enabled. |
| Device isolation and administration | Restrict camera traffic and administrative access. | Verify recording and time sync still work. Check that only authorized support traffic reaches the bastion over SSH. |
| Policy cleanup | Remove an expired grant, a broad ERP rule and a duplicate. | Confirm ERP HTTPS matches P195 and DNS still matches P101 after removing P901. |

Two checks go beyond an allow/deny comparison. Enabling logging on P112 leaves the access decision unchanged. Removing the duplicate P901 also leaves traffic decisions unchanged. Both require inspecting the rules themselves.

## Network design

The model combines Udaipur, Ahmedabad and Jaipur with separate staff and vendor VPN profiles. One ordered rule list represents the shared policy boundary.

<img src="assets/architecture.png" alt="Three manufacturing sites and two VPN profiles connect through a shared policy boundary to internal and external services" width="650">

## Evidence and reproducibility

| Review question | Supporting files |
|---|---|
| What access was required? | [Business requirements](inputs/intent.csv) · [Destinations](inputs/destinations.csv) · [Services](inputs/services.csv) |
| Which rules changed? | [Original](inputs/baseline.csv) · [Revised](inputs/candidate.csv) · [Change and rollback plan](docs/Changes.md) |
| Which rules actually handled traffic? | [Original rule coverage](evidence/baseline-review.csv) · [Revised rule coverage](evidence/candidate-review.csv) |
| How were the results checked? | [Method and limitations](docs/Method.md) · [Validation record](docs/Validation.md) · [Automated checks](.github/workflows/verify.yml) |

<details>
<summary><strong>Rebuild the simulator and run the checks locally</strong></summary>

Use Python 3.10+ and Node.js 20+. Both scripts use standard libraries only. Run these commands from the repository root.

```sh
python tools/review.py
node tools/check-dashboard.cjs
git diff --exit-code -- Dashboard.html evidence
```

The Python script rebuilds the dashboard and evidence. The Node.js checks compare 5,600 decisions and exercise all five labs, rule ordering and backup restoration. The final command verifies that regeneration leaves the published dashboard and evidence unchanged.

The PDF, diagrams and narrative are separate snapshots. Update them manually if the scenario changes.

</details>
