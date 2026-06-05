import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = process.cwd();
const port = Number(process.env.PORT || 5173);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
};

function resolvePath(url = "/") {
  const cleanUrl = decodeURIComponent(url.split("?")[0] || "/");
  const requestedPath = cleanUrl === "/" ? "/index.html" : cleanUrl;
  const resolved = normalize(join(root, requestedPath));

  return resolved.startsWith(root) ? resolved : null;
}

const server = createServer(async (request, response) => {
  const resolved = resolvePath(request.url);

  if (!resolved) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const file = await stat(resolved);

    if (!file.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[extname(resolved)] || "application/octet-stream",
    });
    createReadStream(resolved).pipe(response);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
});

server.listen(port, () => {
  console.log(`API Ecommerce App running at http://localhost:${port}`);
});
