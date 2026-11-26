/**
 * week11/scripts/serve_frontend.js
 * 교수 시연용 브라우저 화면(frontend/index.html)을 http://localhost:3000 으로 제공하는 아주 작은 서버.
 * 추가 설치가 필요 없습니다 (Node.js 내장 모듈만 사용).
 *
 * 실행 (macOS 터미널 / Windows PowerShell / Git Bash 동일):
 *   node scripts/serve_frontend.js            (Windows PowerShell: node scripts\serve_frontend.js)
 *
 * 사전 조건: 다른 터미널에서 `npx hardhat node` 실행 중, 한 번 `npx hardhat compile` 완료.
 * 포트 변경: PORT=3100 node scripts/serve_frontend.js  (PowerShell: $env:PORT=3100; node scripts\serve_frontend.js)
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const PORT = Number(process.env.PORT || 3000);

// 허용 목록 방식: 아래 5개 경로 외에는 아무 파일도 내보내지 않습니다.
const HTML = "text/html; charset=utf-8";
const JS = "application/javascript; charset=utf-8";
const JSON_T = "application/json; charset=utf-8";
const routes = {
  "/": ["frontend/index.html", HTML, ""],
  "/index.html": ["frontend/index.html", HTML, ""],
  "/ethers.js": ["node_modules/ethers/dist/ethers.umd.min.js", JS, "먼저 week11 폴더에서 npm install 을 실행하세요."],
  "/KMUToken.json": ["artifacts/contracts/KMUToken.sol/KMUToken.json", JSON_T, "먼저 week11 폴더에서 npx hardhat compile 을 실행하세요."],
  "/deployed_kmut.json": ["deployed_kmut.json", JSON_T, "아직 배포 기록이 없습니다. (화면에서 새로 배포할 수도 있습니다)"],
};

const server = http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  const r = routes[url];
  if (!r) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("404 Not Found");
  }
  const file = path.join(root, r[0]);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(`파일이 없습니다: ${r[0]}\n${r[2]}`);
    }
    res.writeHead(200, { "Content-Type": r[1], "Cache-Control": "no-store" });
    res.end(data);
  });
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(`❌ 포트 ${PORT}이(가) 이미 사용 중입니다. 다른 포트로 실행하세요: PORT=3100 node scripts/serve_frontend.js`);
  } else {
    console.error(e);
  }
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`✅ KMUToken 화면 서버 실행 중: http://localhost:${PORT}`);
  console.log("   (로컬 Hardhat 노드 http://127.0.0.1:8545 에 연결합니다. 끄려면 Ctrl+C)");
});
