import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function openTrainingDatabase(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../schema/lessons.sql", import.meta.url), "utf8"));
  db.exec(readFileSync(new URL("../data/seed.sql", import.meta.url), "utf8"));
  return db;
}
