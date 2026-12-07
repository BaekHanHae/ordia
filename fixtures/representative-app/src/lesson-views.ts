import type { DatabaseSync } from "node:sqlite";
import { findLesson, listLessons } from "./lessons.js";
import { escapeHtml, page } from "./layout.js";
import { reportControls } from "./report-view.js";

export function renderRegister(db: DatabaseSync): string {
  const lessons = listLessons(db);
  const rows = lessons.map(lesson => `<tr>
    <td><a href="/lessons/${Number(lesson.id)}">${escapeHtml(String(lesson.title))}</a></td>
    <td>${escapeHtml(String(lesson.track))}</td><td>${escapeHtml(String(lesson.room))}</td>
  </tr>`).join("");
  return page("Lesson register", `<h1>Lesson register</h1>
    <p class="summary">${lessons.length} scheduled lessons</p>
    <div class="table-wrap"><table><thead><tr><th>Lesson</th><th>Track</th><th>Room</th>
    </tr></thead><tbody>${rows}</tbody></table></div>
    ${reportControls()}`);
}

export function renderDetail(db: DatabaseSync, id: number): string | undefined {
  const lesson = findLesson(db, id);
  if (!lesson) return undefined;
  const title = String(lesson.title);
  return page(title, `<nav><a href="/">Lesson register</a> / Detail</nav>
    <h1>${escapeHtml(title)}</h1>
    <dl><dt>Track</dt><dd>${escapeHtml(String(lesson.track))}</dd>
    <dt>Room</dt><dd>${escapeHtml(String(lesson.room))}</dd>
    <dt>Learning objective</dt><dd>${escapeHtml(String(lesson.objective))}</dd></dl>`);
}
