# Training desk

A synthetic, local training-operations web app. The lesson register links to each lesson and to a report of reviewed attempts. All names and records are invented. Each start loads the declared schema and seed rows into a fresh in-memory SQLite database.

## Run locally

Use Node.js 22.13 or later and npm. Run these commands in the fixture directory.

```sh
npm ci --cache .npm-cache
npm run build
npm start
```

Open `http://127.0.0.1:8784`. Set `PORT` to choose another port. The TypeScript build emits JavaScript under `dist/`. The server reads its schema, seed and stylesheet from the fixture and exposes only the web screens and stylesheet.

## Evaluation copies

The neutral task is in `work/brief.md`. From the repository root, `git archive <fixture-commit> fixtures/representative-app` produces the input archive for both arms. The fixture's export rule omits `ANSWER-KEY.md`, and Git archives omit repository history. Give subjects the archived files only. The observer retains the committed key and its SHA-256 digest. Keep task outputs in the evaluation copy.
