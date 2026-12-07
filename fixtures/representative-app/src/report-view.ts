import type { DatabaseSync } from "node:sqlite";
import { listAttempts } from "./attempts.js";
import { escapeHtml, page } from "./layout.js";

export function reportControls(): string {
  return `<form class="report-controls" action="/report" method="get">
    <label for="score-format">Score display</label>
    <select id="score-format" name="format">
      <option value="">As recorded</option>
      <option value="percent">Percentage</option>
      <option value="fraction">Out of 100</option>
    </select>
    <button type="submit">Lesson report</button>
  </form>`;
}

function percentage(score: number): string {
  return `${score}%`;
}

function fraction(score: number): string {
  return `${score} / 100`;
}

const formatters = new Map<string, (score: number) => string>([
  ["percent", percentage],
  ["fraction", fraction]
]);

export function renderReport(db: DatabaseSync, format: string | null): string {
  const attempts = listAttempts(db);
  const formatter = formatters.get(format ?? "");
  const rows = attempts.map(attempt => {
    const score = formatter ? formatter(attempt.score) : String(attempt.score);
    return `<tr><td class="number">${attempt.id}</td>
      <td><a href="/lessons/${attempt.lessonId}">${escapeHtml(attempt.title)}</a></td>
      <td>${escapeHtml(attempt.reviewer)}</td><td class="number">${escapeHtml(score)}</td></tr>`;
  }).join("");
  return page("Lesson report", `<nav><a href="/">Lesson register</a> / Report</nav>
    <h1>Lesson report</h1><p class="summary">${attempts.length} reviewed attempts</p>
    <div class="table-wrap"><table><caption>Attempt results</caption><thead><tr>
    <th>Attempt</th><th>Lesson</th><th>Reviewer</th><th>Score</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`);
}
