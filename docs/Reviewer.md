# Meridian NGFW · Five firewall decisions

**Lab participant** · Mohammed Aleem Hasan  
**Session result** · [5/5 labs passed · View the completed session](../assets/Labs-Completed.png)

The examples below reproduce the reference changes using the [baseline](../inputs/baseline.csv), [candidate](../inputs/candidate.csv) and [test matrix](../evidence/flow-tests.csv). The reference candidate is generated independently of any browser session.

## 1 · Guest isolation

**Question.** Why can a guest reach Payroll when a deny already exists?

P001 allows HTTPS to all eleven internal targets. It matches before P002. Moving P002 higher fixes Payroll but leaves ten other internal targets reachable. Removing P001 lets P002 handle Payroll. Guest browsing and DNS still use P117 and P116.

**Check.** Compare UDR-Guest → Payroll → HTTPS with UDR-Guest → Web → HTTPS. The first must be denied and the second accepted.

## 2 · Vendor VPN

The vendor needs only the portal over HTTPS. P003 covers 11 internal targets and 10 services, including that one approved pair. The extra 109 are possible combinations. Session logs would be needed to measure actual use.

**Check.** Retire P003. Portal HTTPS should hit P200, while Files SMB and Payroll HTTPS should fall through to implicit deny. Deleting both P003 and P200 would disrupt the approved portal.

## 3 · Payroll visibility

P112 already permits Finance to use Payroll. Enabling logging preserves the action. An access-only test would miss the difference.

**Check.** In Policy Lookup, select UDR-Finance → Payroll → HTTPS. Generate a new simulated session and look for P112 in Forward Traffic. In a real deployment, separately verify delivery to the receiver using time, source, destination and rule ID.

## 4 · Camera and administration boundaries

Remove the external camera exception P004, the office exception P005 and the old Telnet rule P006. These changes address different risks. The camera group still needs time synchronization and the recorder. Support still needs an approved administration path.

**Check.** AMD-Cameras → Recorder → RTSP and Clock → NTP remain allowed. JPR-Office → Bastion → SSH is denied. UDR-Support → Bastion → SSH is still permitted, while Telnet is denied.

## 5 · Expired access, service scope and duplicates

The P007 review date flags the grant for review. The date by itself does not block access in this simulator. P008 grants every modeled service to ERP, while P195 grants the required HTTPS path. P901 repeats P101 exactly.

**Check.** After cleanup, payroll access for AMD-Office is denied and JPR-Production ERP HTTPS hits P195. Removing P901 leaves UDR-Office DNS on P101. That last change is detectable in the rule list even when every traffic result stays the same.

The [Lab 5 screenshot](../assets/Labs-Completed.png) shows 420/420 flow checks passed and 103 active policies. For AMD-Office → Payroll → HTTPS, the original P007 permit changed to an implicit deny. The connection tests also show ERP HTTPS allowed by P195 and DNS allowed by P101.

## Reconciliation

Seven excess grants plus one duplicate are removed. One retained permit changes its logging setting. The reference therefore contains 111 − 8 = 103 rules. The model also checks that all 102 required connections remain usable. The separate [change plan](Changes.md) covers owner review, staging and rollback.

