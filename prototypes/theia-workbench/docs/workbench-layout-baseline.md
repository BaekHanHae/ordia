# Ordia workbench layout baseline

- **Status:** Approved by the owner (2026-12-16 JST).
- **Approved implementation:** local Theia preview at commit `6da76aa`.
- **Scope:** layout and view behavior only. This is the reference for subsequent implementation, not approval to publish, change execution boundaries, or deploy.

## Layout

| Area | Approved behavior |
| --- | --- |
| Left | Explorer and Search stay on the activity rail. The Chat icon sits directly under Search. Explorer can fold and resize up to 320 px or 35% of the window, whichever is smaller. |
| Center | The current chat or file editor takes the center. With neither visible, show Open Chat, View Run Results, and Start a New Project. Folding Chat reveals an open editor or this empty state. Reopening Chat keeps the draft and its agent arrangement. |
| Agent area | Agent tabs sit above Chat. Keep single, left/right, top/bottom, and 2×2 layouts. The composer places settings (+), message, and Send on one row. |
| Right | Label this pane **View**. Keep the right activity icon and the View full-width/restore button. Browser, Result, and Document remain available. Both boundaries can be dragged. |
| Below View | Terminal and Problems share the native tool drawer. It starts folded. Reopening restores the previous height and does not close existing tabs. |

## Automatic View behavior

In the active chat, one new or modified TXT/Markdown file from a successful run can open once in View as a read-only staged snapshot. Do not take focus, replace a manually selected view, guess between multiple outputs, or replay past runs. No automatic confirmation, publication, or external navigation. Browser/HTML automation and PDF/Office preview remain separate, unapproved extensions of this implementation.

For later changes, use the layout above as the regression baseline. Earlier README entries describe intermediate iterations and are not the current specification. Functional evidence and the boundary of verification are recorded in [the View preview notes](automatic-view-preview.md) and README.
