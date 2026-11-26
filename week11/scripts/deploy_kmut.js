/**
 * week11/scripts/deploy_kmut.js
 * KMUToken(ERC-20)을 로컬 Hardhat 노드에 배포하고 주소를 deployed_kmut.json 에 저장
 *
 * 실행 (macOS 터미널 / Windows PowerShell / Git Bash 동일):
 *   npx hardhat run scripts/deploy_kmut.js --network localhost
 *
 * 사전 조건: 다른 터미널에서 `npx hardhat node` 가 실행 중일 것
 */

const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const initialSupply = 1000n; // 단위: KMUT (컨트랙트 내부에서 10^18 곱함)
  console.log(`KMUToken 배포 중 (초기 발행: ${initialSupply} KMUT)...`);

  const token = await ethers.deployContract("KMUToken", [initialSupply]);
  await token.waitForDeployment();

  const addr = await token.getAddress();
  const [deployer] = await ethers.getSigners();
  console.log(`\n✅ 배포 완료: ${addr}`);
  console.log(`   owner(배포자): ${deployer.address}`);

  const out = path.join(__dirname, "..", "deployed_kmut.json");
  fs.writeFileSync(out, JSON.stringify({ address: addr }, null, 2));
  console.log(`   주소를 저장했습니다: deployed_kmut.json`);
  console.log(`\n다음 단계: node scripts/read_kmut.js`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
