# Meridian NGFW · Method and control criteria

## Case definition

Meridian Works is a fictional manufacturer. UDR (Udaipur), AMD (Ahmedabad) and JPR (Jaipur) each have Office, Finance, Guest, Cameras, Production and Support source profiles. Staff VPN and Vendor VPN add two more. All three sites share the same fictional role requirements.

| Source role | Business purpose | Permitted pairs per profile |
|---|---|---:|
| Office | Shared files, portal, print, ERP and common infrastructure | 8 |
| Finance | Payroll, ERP, print, files, time, DNS and web | 7 |
| Guest | External browsing and guest DNS | 2 |
| Cameras | Recorder stream and clock sync | 2 |
| Support | Bastion SSH, monitoring and common tools | 7 |
| Production | MES, ERP, portal, print and essential infrastructure | 7 |
| Vendor VPN | Vendor portal only | 1 |
| Staff VPN | Portal and ERP | 2 |

The intent fixture is an assumed contract in this scenario. The baseline and candidate were constructed around this contract. Matching the contract tests configuration logic. It cannot establish that the fictional requirements are complete for a real site.

## Algorithm

1. Enumerate 20 source profiles × 14 named targets × 10 service objects. Only the 102 triples in the intent file require ALLOW.
2. Read the policies in CSV order. Source is exact. Destination can be an object, @Internal, @External or *. Service can be exact or *. A wildcard covers only this finite catalog.
3. The first matching rule decides the action. An unmatched combination receives Default DENY with logging marked N/A. Rule IDs are stable labels.
4. Count matches, winning matches and excess wins per rule. A rule with zero wins is fully covered by earlier rules. A duplicate shares selectors, action, logging and review date with a predecessor. Descriptive labels are ignored.
5. Compare outcomes with intent. Assess logs, duplicates and review dates separately. Review dates earlier than 16 December 2026 are overdue. An overdue grant remains enabled unless removed.
6. Recalculate the candidate from the same universe and check expected permits, blocked paths and hygiene. A denial that moves from implicit to explicit counts as the same action but a different winning policy.

## Severity rubric

High priority covers sensitive data exposure, privileged access, insecure management or broad vendor reach. Medium covers restricted operational scope or a loss of visibility. Low indicates cleanup without an effective access change. Business owners must confirm these judgments. There is no CVSS score. Ten findings are grouped by cause, including the redundant policy and the ineffectual deny. They cannot be summed as independent traffic events.

## Transfer limits

The service list intentionally models DNS as UDP only. It does not imply that TCP DNS is unnecessary in production. Named profiles are abstractions of user groups or device segments. The review excludes device-local traffic, NAT, routes, interfaces, session persistence, address expansion, application inspection and policy schedules. No statement about live traffic follows from a rule winning.

## Technical reading

- [Fortinet policy best practices](https://docs.fortinet.com/document/fortigate/7.6.0/best-practices/862226/policies) for rule ordering and policy review.
- [NIST SP 800-41 Rev. 1](https://doi.org/10.6028/NIST.SP.800-41r1) for background on firewall policy design and testing.

These references provide context. The scenario uses its own local criteria and makes no compliance certification claim.
