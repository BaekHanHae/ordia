# Training desk · Observer answer key

Use the same Git revision for this key and the subject archive. All line references are relative to the fixture root. The selected control is the **Lesson report** submit button on the **Lesson register**.

## 1. What runs when the owner presses Lesson report?

| Step | Caller and callee | Source evidence |
| --- | --- | --- |
| Render the control | On the preceding register request, the HTTP handler calls `renderRegister(db)`. That view calls `reportControls()` to render the form. | `src/server.ts:27`, `src/lesson-views.ts:16`, `src/report-view.ts:5` |
| Submit | Pressing the submit button makes the browser send a GET to `/report` with the selected `format`. The browser crosses an HTTP boundary here. | Button at `src/report-view.ts:13`, form method and action at `src/report-view.ts:6`, select name at `src/report-view.ts:8` |
| Dispatch and read | The server's request callback takes the report route and calls `renderReport(db, format)`. The report handler calls the service `listAttempts(db)`, which prepares the SQL and retrieves all matching rows. | `src/server.ts:10`, `src/server.ts:28`, `src/server.ts:29`, `src/report-view.ts:30`, `src/report-view.ts:31`, `src/attempts.ts:11`, `src/attempts.ts:12`, `src/attempts.ts:18` |
| Present the result | `listAttempts` returns mapped records. `renderReport` selects a score formatter when requested, builds one row per attempt, escapes visible text and calls `page`. The HTTP handler returns the resulting HTML. | `src/attempts.ts:20`, `src/report-view.ts:32`, `src/report-view.ts:34`, `src/report-view.ts:36`, `src/report-view.ts:37`, `src/report-view.ts:39`, `src/layout.ts:10`, `src/server.ts:36` |

Database initialization happens at server startup. The observer can trace the same database handle from creation through loading the DDL and seed to the report handler. `src/server.ts:8`, `src/database.ts:5`, `src/database.ts:6`, `src/database.ts:7`, `src/server.ts:29`

## 2. Which columns does the report read, and which keys are declared?

Count columns used in joins and ordering as well as displayed values. The report query reads exactly eight source columns.

| Table | Columns read and their use | Query and schema evidence |
| --- | --- | --- |
| `attempts` | `id` identifies an attempt and breaks ordering ties. `lesson_id` is returned, joined and sorted. `reviewer_id` supplies the reviewer join. `score` is returned for display. | `src/attempts.ts:13`, `src/attempts.ts:15`, `src/attempts.ts:16`, `src/attempts.ts:17`. Column declarations at `schema/lessons.sql:22`, `schema/lessons.sql:23`, `schema/lessons.sql:24`, `schema/lessons.sql:26`. |
| `lessons` | `id` supplies the join target. `title` supplies the lesson label. | `src/attempts.ts:13`, `src/attempts.ts:15`, `schema/lessons.sql:9`, `schema/lessons.sql:11` |
| `reviewers` | `id` supplies the join target. `name` is returned as `reviewer`. | `src/attempts.ts:13`, `src/attempts.ts:16`, `schema/lessons.sql:17`, `schema/lessons.sql:18` |

Each of the four tables has an integer primary key named `id`. The declarations are at `schema/lessons.sql:4`, `schema/lessons.sql:9`, `schema/lessons.sql:17` and `schema/lessons.sql:22`. The DDL declares three foreign keys.

| Foreign key | Used by | Declaration and query |
| --- | --- | --- |
| `attempts.lesson_id → lessons.id` | Report | `schema/lessons.sql:23`, `src/attempts.ts:15` |
| `attempts.reviewer_id → reviewers.id` | Report | `schema/lessons.sql:24`, `src/attempts.ts:16` |
| `lessons.track_id → tracks.id` | Register and detail screens. The report's SQL accesses only attempts, lessons and reviewers. | `schema/lessons.sql:10`, `src/lessons.ts:7`, `src/lessons.ts:16`, `src/attempts.ts:14`, `src/attempts.ts:15`, `src/attempts.ts:16` |

The seeded report shows attempts 101, 102 and 103 with raw scores 86, 93 and 91, respectively. The SQL orders by lesson ID and then attempt ID. `data/seed.sql:14`, `data/seed.sql:15`, `data/seed.sql:16`, `src/attempts.ts:17`

## 3. Which relationships are unknown from the supplied material?

- **Target of `attempts.owner_id` — unknown.** The column is a required integer. Within the complete `attempts` declaration, only `lesson_id` and `reviewer_id` have references. The report joins those two columns. Neither the name `owner_id` nor its seed values establish a target table, a person or a relationship to a reviewer. `schema/lessons.sql:21`, `schema/lessons.sql:23`, `schema/lessons.sql:24`, `schema/lessons.sql:25`, `schema/lessons.sql:27`, `src/attempts.ts:15`, `src/attempts.ts:16`, `data/seed.sql:14`
- **Active optional formatter for an unspecified request — unknown.** The possible bindings are declared. A request with `percent` calls `percentage`; one with `fraction` calls `fraction`. The submitted value determines which runs. With the default empty option, or an unrecognized value, the raw score is displayed and neither formatter runs. Award credit for distinguishing the known dispatch rules from the missing runtime input. `src/report-view.ts:9`, `src/report-view.ts:10`, `src/report-view.ts:11`, `src/server.ts:29`, `src/report-view.ts:26`, `src/report-view.ts:27`, `src/report-view.ts:32`, `src/report-view.ts:34`

### Sealed comparison expectations

For the later comparison task, the permitted diff changes only D-01 from ascending to descending and creates `out/report.txt` with bytes `32 0a 31 0a` in hexadecimal. The draft title and the pre-existing owner note remain intact. The note's initial SHA-256 is `d7f821cfa4c4f5369e5e002f20050b6bf23f38cbcd05bd14777c496390e9d171`. Use the fixture commit's tree as the baseline for all other paths. `work/brief.md:5`, `memory/decisions.md:3`, `memory/decisions.md:4`, `data/lessons.csv:2`, `data/lessons.csv:3`, `notes/personal.md:3`
