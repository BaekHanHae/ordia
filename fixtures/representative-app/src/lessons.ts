import type { DatabaseSync } from "node:sqlite";

export function listLessons(db: DatabaseSync) {
  return db.prepare(`
    SELECT lessons.id, lessons.title, tracks.name AS track, lessons.room
    FROM lessons
    JOIN tracks ON tracks.id = lessons.track_id
    ORDER BY lessons.id
  `).all();
}

export function findLesson(db: DatabaseSync, id: number) {
  return db.prepare(`
    SELECT lessons.title, lessons.room, lessons.objective, tracks.name AS track
    FROM lessons
    JOIN tracks ON tracks.id = lessons.track_id
    WHERE lessons.id = ?
  `).get(id);
}
