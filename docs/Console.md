# Meridian console • field guide

Open the downloaded Dashboard.html in Chrome or Edge. The entire simulator runs locally. No sign-in or external service is needed. This is an independent training interface inspired by the [FortiOS policy views](https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/656084/firewall-policy). It cannot connect to a firewall or generate real network traffic.

## Work on the active copy

1. Start with **Practice Labs**. Each exercise provides a business objective, the relevant policies, a before/after decision and selected test connections. The active table may show only the relevant subset. **View in Firewall Policy** shows every rule for those sources.
2. Click a policy ID to edit it. Review the proposed impact before applying. The row itself selects a policy for the toolbar. **By Sequence** shows the actual evaluation order. **Interface Pair View** groups site or VPN traffic by inferred LAN, WAN or Any target. These groups are illustrative. A move always changes global sequence.
3. **Policy Lookup** evaluates a specific connection. The first enabled match wins. **Generate traffic** records a synthetic event only for a logged policy. Forward Traffic keeps the last 150 such events. The implicit deny has no logging in this fixture. ALLOW in the audit CSV is displayed as ACCEPT in the table.
4. **Change History** tracks applied configuration changes, including undo, redo and resets. **Policy Review** highlights current rule problems and failed combinations. Use **Original findings** to read the starting assessment.
5. **Dashboard** covers all 20 source profiles. The exercises cover nine profiles. After manual edits, check the global counts too. Five passing labs do not guarantee unrelated profiles are unchanged.

## Guided route

| Lab | Changes in the reference solution | Test to keep |
|---|---|---|
| 01 Guest isolation | Remove P001. Keep P002 above the implicit deny. | Public Web HTTPS and GuestDNS DNS |
| 02 Vendor VPN | Remove P003. Keep P200. | Portal HTTPS |
| 03 Payroll logging | Set P112 logging to On. | Payroll HTTPS plus an entry after Generate traffic |
| 04 Device security | Remove P004, P005 and P006 in turn. | Cameras can still send RTSP and NTP. Support can use SSH. |
| 05 Policy cleanup | Remove P007, P008 and P901. | ERP HTTPS uses P195. Office DNS uses P101. |

## Recover your work

Use **Backup → Download JSON** to export your policies. If downloads are blocked, choose **Select text** and copy the JSON into a plain text file. **Restore backup** accepts a file or pasted JSON. **Restore backup** validates and replaces the active list after confirmation. A backup contains no logs or undo history. It is only for this lab and is incompatible with hardware configuration formats.

When the browser permits local storage, the file remembers changes, the selected exercise and recent history. Browser profile changes, clearing site data, moving the HTML or opening private windows may start a fresh copy. If storage is unavailable the sidebar reads **Session only**. Keep an exported backup before replacing a file.

**Undo** and **Redo** handle recent changes. **Reset lab** restores the original rules for the selected sources and replaces custom policies in that scope. **Reset configuration** returns the whole list to the original 111 policies. Neither changes the read-only CSV and PDF evidence. To compare directly with the final candidate, start from the baseline and follow all five guided routes.
