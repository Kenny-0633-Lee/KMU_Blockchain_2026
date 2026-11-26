/**
 * week11/scripts/read_kmut.js
 * ===========================
 * ethers.js v6 — KMUToken(ERC-20) 연동 실습
 *
 * 실행 (macOS 터미널 / Windows Git Bash):  node scripts/read_kmut.js
 * 실행 (Windows PowerShell):               node scripts\read_kmut.js
 *
 * 사전 조건:
 *   1. npx hardhat node 가 별도 터미널에서 실행 중일 것
 *   2. npx hardhat run scripts/deploy_kmut.js --network localhost 로 배포 완료
 *      (주소는 deployed_kmut.json 에 저장됨)
 */

"use strict";
const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

const RPC_URL = "http://127.0.0.1:8545";

// Hardhat이 모두에게 공개한 로컬 테스트 계정 #0 의 개인키 (실제 자산 없음)
const PRIVATE_KEY =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

// ── 컨트랙트 주소: deployed_kmut.json → 환경변수 → 기본값 순서 ──────────────
function loadAddress() {
  const f = path.join(__dirname, "..", "deployed_kmut.json");
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8")).address;
  if (process.env.CONTRACT_ADDRESS) return process.env.CONTRACT_ADDRESS;
  return "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // 첫 배포 기본 주소
}

// ── ABI: hardhat compile 후 artifacts 에서 읽기 ───────────────────────────
const artifactPath = path.join(
  __dirname, "..", "artifacts", "contracts", "KMUToken.sol", "KMUToken.json"
);
if (!fs.existsSync(artifactPath)) {
  console.error("❌ artifacts 없음 — 먼저 실행: npx hardhat compile");
  process.exit(1);
}
const { abi } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

const fmt = (v) => ethers.formatUnits(v, 18); // 10^18 단위를 사람이 읽는 KMUT 로

async function main() {
  console.log("=".repeat(55));
  console.log("  11주차 — ethers.js 로 KMUToken(ERC-20) 읽고 쓰기");
  console.log("=".repeat(55));

  // 1. Provider: 읽기 전용 연결
  console.log("\n1. Provider 연결");
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const network = await provider.getNetwork();
  console.log(`   RPC: ${RPC_URL}`);
  console.log(`   Chain ID: ${network.chainId}`);

  // 2. Signer: 서명 가능한 지갑 (로컬 테스트 계정 #0)
  console.log("\n2. Signer 설정");
  const signer = new ethers.Wallet(PRIVATE_KEY, provider);
  console.log(`   지갑 주소: ${signer.address}`);
  console.log(`   잔액: ${ethers.formatEther(await provider.getBalance(signer.address))} ETH`);

  // 3. Contract 인스턴스
  const address = loadAddress();
  console.log("\n3. Contract 연결");
  console.log(`   주소: ${address}`);
  const code = await provider.getCode(address);
  if (code === "0x") {
    console.error("❌ 이 주소에 컨트랙트가 없습니다. 노드를 재시작했다면 deploy_kmut.js 를 다시 실행하세요.");
    process.exit(1);
  }
  const token = new ethers.Contract(address, abi, signer);

  // 받는 사람: 로컬 테스트 계정 #1
  const accounts = await provider.listAccounts();
  const bob = accounts[1].address;

  // 4. 읽기 (view — 가스 없음)
  console.log("\n4. 읽기 호출 (view, 가스 없음)");
  console.log(`   name / symbol / decimals: ${await token.name()} / ${await token.symbol()} / ${await token.decimals()}`);
  console.log(`   totalSupply:    ${fmt(await token.totalSupply())} KMUT`);
  console.log(`   balanceOf(나):  ${fmt(await token.balanceOf(signer.address))} KMUT`);
  console.log(`   balanceOfKMUT:  ${await token.balanceOfKMUT(signer.address)}  (컨트랙트가 10^18 을 나눠 줌)`);
  console.log(`   balanceOf(받는 사람): ${fmt(await token.balanceOf(bob))} KMUT`);

  // 5. 쓰기 (transaction — 가스 사용)
  console.log("\n5. 쓰기 호출: transfer(받는 사람, 10 KMUT)");
  const amount = ethers.parseUnits("10", 18); // 내부 단위 10 * 10^18
  const tx = await token.transfer(bob, amount);
  console.log(`   TX 해시: ${tx.hash}`);
  const receipt = await tx.wait(); // 블록에 포함될 때까지 대기
  console.log(`   ✅ 블록 번호: ${receipt.blockNumber}`);
  console.log(`   ✅ 가스 사용: ${receipt.gasUsed} gas`);

  // 6. 이벤트 확인: 이 트랜잭션이 남긴 Transfer 로그
  console.log("\n6. 이벤트 로그 확인 (Transfer)");
  const logs = await token.queryFilter(token.filters.Transfer(), receipt.blockNumber, receipt.blockNumber);
  for (const ev of logs) {
    console.log(`   📢 Transfer: ${ev.args.from} → ${ev.args.to}, ${fmt(ev.args.value)} KMUT`);
  }

  // 7. 변경 확인
  console.log("\n7. 변경 후 잔액");
  console.log(`   balanceOf(나):  ${fmt(await token.balanceOf(signer.address))} KMUT`);
  console.log(`   balanceOf(받는 사람): ${fmt(await token.balanceOf(bob))} KMUT`);

  console.log("\n" + "=".repeat(55));
  console.log("  실습 완료!");
  console.log("=".repeat(55));
  process.exit(0);
}

main().catch((e) => {
  console.error("❌ 오류:", e.message);
  process.exit(1);
});
