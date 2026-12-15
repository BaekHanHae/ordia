# Automatic View selection after a run

Status: the first document-only slice is implemented in the isolated Theia preview. The host, execution permissions, and confirmation flow are unchanged. Automatic browser, PDF, and Office previews are not implemented.

## Implemented slice
- Only a new execution or follow-up started in the active chat can open one View automatically. A successful run must report exit code zero and no run or persistence error; the host can otherwise report `finished` even when a process failed.
- Without host-declared artifact metadata, exactly one new or modified TXT/Markdown snapshot is the conservative default. Memory proposals, unsafe names, empty/binary-looking text, and snapshots at the 20,000-character limit stay in manual Result. The preview renders escaped text, not HTML, and does not open the source path, issue a browser request, or confirm the run.
- Changing chat, switching View, folding chat, stopping or confirming the pending run cancels the automatic action. Revealing View does not activate it or move focus out of the composer. Existing history is never replayed as an automatic action.

## Existing paths
- The chat polls for run state approximately every three seconds, then refreshes the selected thread's run detail. Run details contain status, events, staged diff entries, errors and applied files.
- The existing result button opens View on the Result tab, using the run detail. The current response does not declare a validated preview kind, primary artifact, or served URL.
- The Document tab currently uses a user-operated file picker and reads local text up to 512 KiB. Staged text is already available in diff snapshots, but the current host truncates those snapshots to 20,000 characters. It is suitable for a labeled excerpt, not as a full-file artifact API.
- The Browser tab currently accepts a user-entered URL and embeds it in a sandboxed iframe. Embedded pages can refuse framing. See [MDN: frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors).

## Longer-term design
1. For a newly finished run in the active chat, have the host identify one validated primary TXT/Markdown artifact in that run's staging area. Open it as read-only in View without stealing typing focus. Start with a labeled snapshot or add a dedicated authorized read endpoint if the complete document is needed. Keep staging and confirmation separate.
2. For generated HTML, use an application-managed, isolated local preview with explicit permissions and no implicit external requests. Prefer static rendering first. Do not open URLs found in chat or logs, arbitrary file paths, or authenticated sessions automatically.
3. If a primary artifact is missing, ambiguous, unsupported or blocked, keep the current View and offer Result or a user-selected file/link. Keep PDF/Office rendering as a separate decision.

Run the automatic action once per new run. An old result loaded on startup, a switch to another chat, a failed/stopped run, or a user who chose a different View should not open or replace the current preview. Test positive document and local HTML cases as well as refusal and no-focus-stealing cases before moving beyond a development preview.

## Verification
Five deterministic selector tests pass. The Mac browser exercised the actual Theia chat and View with synthetic responses intercepted in the test tab: no history replay, one successful preview with unchanged composer focus, one follow-up preview, no repeated preview on polling, no automatic document for ambiguous or unsuccessful output, and no overwrite after a manual tab change. No real agent, external URL, or confirm request was used.
