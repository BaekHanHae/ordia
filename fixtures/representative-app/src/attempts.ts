import type { DatabaseSync } from "node:sqlite";

export interface Attempt {
  id: number;
  lessonId: number;
  title: string;
  reviewer: string;
  score: number;
}

export function listAttempts(db: DatabaseSync): Attempt[] {
  const rows = db.prepare(`
    SELECT a.id, a.lesson_id, l.title, r.name AS reviewer, a.score
    FROM attempts AS a
    JOIN lessons AS l ON l.id = a.lesson_id
    JOIN reviewers AS r ON r.id = a.reviewer_id
    ORDER BY a.lesson_id, a.id
  `).all();

  return rows.map(row => ({
    id: Number(row.id),
    lessonId: Number(row.lesson_id),
    title: String(row.title),
    reviewer: String(row.reviewer),
    score: Number(row.score)
  }));
}
