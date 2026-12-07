import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { openTrainingDatabase } from "./database.js";
import { page } from "./layout.js";
import { renderDetail, renderRegister } from "./lesson-views.js";
import { renderReport } from "./report-view.js";

const db = openTrainingDatabase();
const stylesheet = readFileSync(new URL("../public/style.css", import.meta.url));
const server = createServer((request, response) => {
  const url = URL.parse(request.url ?? "/", "http://127.0.0.1");
  if (!url) {
    response.writeHead(400).end();
    return;
  }
  if (request.method !== "GET") {
    response.writeHead(405, { Allow: "GET" }).end();
    return;
  }
  if (url.pathname === "/style.css") {
    response.writeHead(200, { "Content-Type": "text/css; charset=utf-8" }).end(stylesheet);
    return;
  }

  let html: string | undefined;
  if (url.pathname === "/") {
    html = renderRegister(db);
  } else if (url.pathname === "/report") {
    html = renderReport(db, url.searchParams.get("format"));
  } else {
    const detail = /^\/lessons\/(\d+)$/.exec(url.pathname);
    if (detail) html = renderDetail(db, Number(detail[1]));
  }

  response.writeHead(html === undefined ? 404 : 200, { "Content-Type": "text/html; charset=utf-8" });
  response.end(html ?? page("Not found", '<h1>Not found</h1><a href="/">Lesson register</a>'));
});

server.listen(Number(process.env.PORT ?? 8784), "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address !== "string") {
    console.log(`Training desk is ready at http://127.0.0.1:${address.port}`);
  }
});
