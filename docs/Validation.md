# Meridian NGFW · Validation record · fixture v1

The Python evaluator builds coverage sets in rule order. The JavaScript trace independently filters matching rules for a single input and selects the first one. Both read the same simulated rule data. The checks below are bounded model tests.

| Source | Target | Service | Before | Candidate |
|---|---|---|---|---|
| UDR-Guest | Payroll | HTTPS | P001 allow | P002 deny |
| UDR-Guest | Web | HTTPS | Allow | Allow |
| VPN-Vendor | Portal | HTTPS | P003 allow | P200 allow |
| VPN-Vendor | Files | SMB | P003 allow | Default deny |
| AMD-Cameras | Web | HTTPS | P004 allow | Default deny |
| JPR-Production | ERP | HTTPS | P008 allow | P195 allow |
| UDR-Finance | Payroll | HTTPS | P112 logging off | P112 logging on |
| UDR-Office | Resolver | DNS | P101 allow | P101 allow |

Run the commands in the README from the project root. The Python checks pin the baseline exceptions, shadowed IDs, logging gap, duplicate, overdue policy and candidate outcomes. The Node test compares action, logging and winning policy for all 5,600 decisions. It also checks the five guided changes against the candidate, catches a missing portal rule and verifies duplicate detection and backup validation. The CSV label Default maps to Implicit in the console.

## Interpreting difficult cases

- P002, P195, P200 and P901 each have zero wins in the baseline. Only P901 is a duplicate. P195 and P200 are necessary under the candidate.
- P003 covers eleven internal targets and ten services. Of 110 combinations, the business requires only portal HTTPS. This leaves 109 excess permits.
- P112 has one legitimate win and no excess. A comparison limited to expected decisions would miss the logging issue.
- In the baseline 2,536 combinations are denied. The candidate denies 2,698. All 102 intended permits remain.

Checks are designed for this fixture. On a changed fixture the assertions can fail intentionally. Review changed requirements before updating expectations. Do not upload real firewall exports, confidential routes or credentials.

## Interactive exercises

| Lab | Baseline failures | Change | Remaining failures |
|---|---:|---|---:|
| Guest | 11 | Move P002 above P001 | 10 |
| Guest | 11 | Remove P001 | 0 |
| Vendor | 109 | Remove P003 | 0 |
| Finance | 1 | Enable logging on P112 | 0 |
| Device security | 32 | Remove P004, P005 and P006 | 0 |
| Cleanup | 10 | Remove P007, P008 and duplicate P901 | 0 |

The first three labs evaluate 140 combinations each. The last two evaluate 420 each. A check fails when the action differs from intent or an allowed connection lacks policy logging. The separate structure check covers required winning IDs, unused, duplicate and overdue rules. P901 has no effect on access and must still be removed.

Local desktop and narrow-screen views were inspected in Qt WebEngine. A separate UI smoke test exercised the interactive guest correction, lookup, logging before and after a manual edit, change history, all five guided routes, undo and redo, policy creation and deletion. Actual appliance validation remains out of scope.
