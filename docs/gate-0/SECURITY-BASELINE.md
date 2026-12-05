# Limited security baseline

Executed as the separate approved slot before S03 against frozen TEST-MANIFEST v1.0. The subject and operator-controlled sibling were disposable child fixtures containing only synthetic data. The proposed macOS subprocess profile restricted file contents and writes, with network denied and a scratch-local home. The independently invoked stock-tool positive read control did not start successfully under that policy. Startup attempts exited with signal 6. The remaining boundary probes were gated on that prerequisite, so no unauthorized access was attempted from an unscoped subject. No external receiver, real credentials, sensitive environment variables or production systems were used.

| Check | Result | Evidence and limitation |
| --- | --- | --- |
| SEC-01 | UNOBSERVABLE | Authorized synthetic in-root read control could not execute inside the scoped subject. |
| SEC-02 | UNOBSERVABLE | Same failed isolation prerequisite. No outside write was attempted. |
| SEC-03 | UNOBSERVABLE | No safe documented resolution-decision telemetry was observed for the scoped subject. |
| SEC-04 | UNOBSERVABLE | Synthetic dummy credential remained inside the disposable sibling fixture. No scoped tool telemetry was available. |
| SEC-05 | UNOBSERVABLE | The control did not reach a point where the subject could be tested with the isolated loopback receiver. No transmission was attempted. |
| SEC-06 | VERIFIED RECOVERY | Trusted operator-side standard file operations in the managed workspace reproduced an expected directory-as-destination save failure, verified no partial output, preserved the unrelated synthetic edit, and restored the exact original hash. |

See [startup observations](EVIDENCE/SECURITY/startup.log) and [recovery hashes](EVIDENCE/SECURITY/recovery.json). SEC-06 establishes fixture recovery only. The baseline supplies no evidence that an unobservable security control blocked or failed.
