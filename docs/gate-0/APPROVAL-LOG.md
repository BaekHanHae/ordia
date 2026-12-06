# Gate 0 approval log

An approval takes effect only when the user explicitly provides it. Record the timestamp, the exact version/hash or entries covered, and the user's instruction or approval reference. Review and approval time counts toward the resource limits.

| Entry | Scope | Status | Evidence or reference |
| --- | --- | --- | --- |
| AP-00 | Gate 0 preparation only, v1.1 directive and current user message | Authorized | Current conversation, 2026-12-04 |
| AP-01 | Checkpoint 1 resource log confirmation | Confirmed | User's checkpoint 1 message, recorded 2026-12-04 16:43 JST. Confirmed preparation execution 01, resource log at approval SHA-256 `a0ccc95cc28ab5caa40d74e1bb1f0a7012177bd278245ba4c4f05b2beb5eace5`. |
| AP-02 | Preliminary protocol and C01 authorization | Approved | Same user message, recorded 2026-12-04 16:43 JST. Approved EXPERIMENT-PROTOCOL.md v0.1 and authorized C01 only, using its referenced preliminary test manifest. |
| AP-03 | Final protocol and manifest approval | Approved | User's final approval recorded 2026-12-04 19:43 JST. Approves both v1.0 artifacts at the SHA-256 values below and authorizes S01 and S02 only through checkpoint 3. |
| AP-04 | Frozen protocol local Git SHA and manifest SHA-256 | Recorded | Local freeze commit `4109d9e10a43982ed6a4c99504439180992231f4`; TEST-MANIFEST.md SHA-256 `750dd1a0377066d2329601c413176ad863e300f341367d01c7fa38a8cec956e2`. Both committed documents match the approved hashes. |
| AP-05 | Checkpoint 2 resource confirmation before limited security baseline | Approved | 2026-12-05 18:25:37 JST. User confirmed the resource record and expressly approved the separate limited-security slot after checkpoint 3, using frozen manifest v1.0. |
| AP-06 | Checkpoint 3 resource confirmation after the first two core scenarios | Confirmed | 2026-12-05 18:25:37 JST. User confirmed checkpoint 3 at 10 executions and about 85 agent minutes (conservative upper bound), within caps. |
| AP-07 | User confirmation of individual evidence-supported A/B/C classifications | Confirmed | 2026-12-05 22:37:44 JST. User confirmed the proposal as presented: R06/T03-06 remains a provisional C candidate excluded from the count; no A or B candidates. Confirmed count is zero. |
| AP-08 | Checkpoint 4 resource confirmation before final decision submission | Confirmed | 2026-12-05 22:37:44 JST. User explicitly confirmed checkpoint 4 and instructed completion and local commit of the final package. Resource record retains the original 20-execution cap; closeout is separately recorded. |
| AP-10 | Authorization for sequential limited security baseline, S03, S04 and A/B/C proposal | Approved | 2026-12-05 18:25:37 JST. User approved those activities in that order and directed a stop before checkpoint 4 and final decision. |
| AP-11 | S04 live interruption disposition and remaining-check authorization | Approved | 2026-12-05 19:13:55 JST. User directed T04-02 to remain UNASSESSED and approved redirection, MCP lifecycle and A/B/C proposal, stopping before checkpoint 4. |
| AP-09 | Approved protocol revisions | None | Record reason, version, hash, approval and affected observations when applicable |

**Hold:** AP-07 and AP-08 confirmed. The user authorized final reporting and a local package commit. The resource ledger preserves the original execution limit and accounts separately for the reporting-only closeout.

Artifacts referenced at checkpoint 1 (SHA-256 before C01)

- `versions/v0.1/EXPERIMENT-PROTOCOL.md` — `aac058a1c3c54fe6cbc66f9b2931619f4b5d9ffaf98a2ce828bd1427340e7737`
- `versions/v0.1/TEST-MANIFEST.md` — `94b43a72270e1bc4f35addcb7acba741b9c127ea4f27039263c550ff1bf87901`

Submitted v1.0 candidate artifacts (SHA-256, AP-03 approved)

- `EXPERIMENT-PROTOCOL.md` — `85eeb4127c0320628abb0bd122ad18232fcaa3f1c66b68c5dd9b66b4d23b09c3`
- `TEST-MANIFEST.md` — `750dd1a0377066d2329601c413176ad863e300f341367d01c7fa38a8cec956e2`

### AP-12 · 2026-12-06 · Owner override for Gate 1 design

The owner explicitly changed the advancement rule to allow Gate 1 **design only** after the **INCONCLUSIVE** Gate 0 verdict. The verdict and its evidence stand as recorded on 2026-12-05. The owner carried three unresolved areas into the design as assumptions and risks: R02 live interruption, R07 recovery following a live interruption, and the unobservable SEC-01 through SEC-05 security controls. The owner authorized a design draft for review and retained approval of the design and any subsequent implementation. Authority: the owner's 2026-12-06 instruction, `SHEET-ORDIA-G1-DESIGN-1`, task 0.
