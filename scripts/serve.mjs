import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "out");
const PORT = Number(process.env.PORT || "3000");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

function resolveFile(urlPath) {
  let clean = decodeURIComponent(urlPath.split("?")[0]).replace(/^\/+/, "");
  if (!clean) clean = "index.html";
  const candidates = [clean, `${clean}.html`, path.join(clean, "index.html")];
  for (const rel of candidates) {
    const abs = path.resolve(OUT_DIR, rel);
    if (!abs.startsWith(OUT_DIR)) continue;
    if (existsSync(abs) && statSync(abs).isFile()) return abs;
  }
  return null;
}

if (!existsSync(OUT_DIR)) {
  console.error("Static export folder 'out' not found. Run 'npm run build' first.");
  process.exit(1);
}

createServer((req, res) => {
  const target = resolveFile(req.url || "/");
  if (!target) {
    const notFound = path.join(OUT_DIR, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(existsSync(notFound) ? readFileSync(notFound) : "Not found");
    return;
  }
  const ext = path.extname(target).toLowerCase();
  const type = MIME_TYPES[ext] || "application/octet-stream";
  const size = statSync(target).size;
  const range = req.headers.range;

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      if (start <= end && start < size) {
        res.writeHead(206, {
          "Content-Type": type,
          "Content-Range": `bytes ${start}-${end}/${size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
        });
        createReadStream(target, { start, end }).pipe(res);
        return;
      }
    }
    res.writeHead(416, { "Content-Range": `bytes */${size}` });
    res.end();
    return;
  }

  res.writeHead(200, {
    "Content-Type": type,
    "Content-Length": size,
    "Accept-Ranges": "bytes",
  });
  createReadStream(target).pipe(res);
}).listen(PORT, "0.0.0.0", () => {
  console.log(`Static Ratnagam Talkies server ready at http://localhost:${PORT}`);
});
