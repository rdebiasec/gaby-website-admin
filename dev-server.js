const http = require("http");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;

const loginHandler = require("./api/admin/login");
const videosHandler = require("./api/admin/videos");

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString();
      if (!raw) return resolve(undefined);
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsed.pathname;

  req.query = Object.fromEntries(parsed.searchParams.entries());
  req.body = await parseBody(req);

  const jsonFn = res.json;
  if (!res.json) {
    res.json = (data) => {
      if (!res.headersSent) {
        res.setHeader("Content-Type", "application/json");
      }
      res.end(JSON.stringify(data));
      return res;
    };
  }

  const origStatus = res.statusCode;
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };

  try {
    if (pathname === "/api/admin/login") {
      return await loginHandler(req, res);
    } else if (pathname.startsWith("/api/admin/videos")) {
      return await videosHandler(req, res);
    } else {
      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Not found" }));
    }
  } catch (err) {
    console.error("Server error:", err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: err.message }));
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Dev server listening on http://0.0.0.0:${PORT}`);
  console.log("Routes:");
  console.log("  POST   /api/admin/login");
  console.log("  GET    /api/admin/videos");
  console.log("  POST   /api/admin/videos");
  console.log("  PUT    /api/admin/videos/:id");
  console.log("  DELETE /api/admin/videos/:id");
});
