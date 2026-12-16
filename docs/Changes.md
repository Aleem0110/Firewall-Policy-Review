# Meridian NGFW · Proposed change record · MW-026

**State:** Model tested. Business review, deployment approval and real-device validation are outstanding.

| Batch | Change | Preserve or verify | Responsible role |
|---|---|---|---|
| A | Remove P003 | Vendor portal via P200. Files must be denied. | Vendor manager |
| B | Remove P001 and keep P002 | Guest web and DNS. Payroll must hit P002. | Network lead |
| C | Remove P004 | Recorder RTSP and Clock NTP. Document firmware update workflow. | Facilities IT |
| D | Remove P005 and P006 | Support SSH and alternative recovery access. Deny office SSH and legacy Telnet. | Infrastructure lead |
| E | Remove P007 | Confirm cover period ended and Finance still has payroll access. | Payroll owner |
| F | Remove P008 | Production ERP HTTPS via P195. Deny other ERP services. | ERP owner |
| G | Change P112 logging to On | Policy ID and timestamp visible in receiving logs. | SOC lead |
| H | Remove P901 | P101 remains the DNS winner. | Network lead |

The model compares the combined end states. The batches describe a proposed staging sequence. Intermediate appliance states have not been tested.

## Change gates

1. Obtain owner approval and identify an operator, reviewer and recovery route. Preserve the approved configuration and current test evidence.
2. Apply one batch to a staging device. Check allowed services and restricted paths using fresh sessions. Record expected and observed rule IDs and check the receiving log system.
3. Stop on a business service failure, new exposure, unexpected rule winner or missing required log. Restore the affected batch from the approved snapshot. Recheck sensitive paths before continuing.
4. Document restored risks and temporary controls. Assign an owner and expiry to exceptions. Reconcile the deployed version with the reviewed candidate before closure.
