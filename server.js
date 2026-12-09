const http = require("node:http");

const HOST = "0.0.0.0";
const PORT = Number(process.env.PORT || 8000);
const MAX_BODY = 16 * 1024;

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function decodeInstruction(code) {
  if (typeof code !== "string") {
    return { ok: false, error: "code must be a string" };
  }

  // Accepted format: <1jkk8hh{DATA}55hn>
  const match = code.match(/^<1jkk8hh\{([^}]*)\}55hn>$/);
  if (!match) {
    return { ok: false, error: "Invalid instruction-code format" };
  }

  return { ok: true, output: `5HN800{${match[1]}}` };
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  if (req.method === "GET" && req.url === "/") {
    return send(res, 200, {
      service: "5HN800 Instruction Server",
      status: "online",
      endpoint: "POST /decode",
      example: { code: "<1jkk8hh{HELLO123}55hn>" }
    });
  }

  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { status: "ok" });
  }

  if (req.method === "POST" && req.url === "/decode") {
    let body = "";
    let tooLarge = false;
    req.setEncoding("utf8");

    req.on("data", chunk => {
      if (tooLarge) return;
      body += chunk;
      if (Buffer.byteLength(body) > MAX_BODY) {
        tooLarge = true;
        send(res, 413, { ok: false, error: "Request body too large" });
        req.destroy();
      }
    });

    req.on("end", () => {
      if (tooLarge) return;
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        return send(res, 400, { ok: false, error: "Body must be valid JSON" });
      }

      const result = decodeInstruction(parsed.code);
      return send(res, result.ok ? 200 : 422, result);
    });
    return;
  }

  return send(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`5HN800 server listening on port ${PORT}`);
});
