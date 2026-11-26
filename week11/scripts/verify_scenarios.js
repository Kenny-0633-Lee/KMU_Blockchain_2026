/**
 * week11/scripts/verify_scenarios.js  (교수 리허설용)
 * Notion 실습 1 의 S1~S8 예상 결과를 Hardhat 내장 네트워크에서 자동 검증합니다.
 * 실행: npx hardhat run scripts/verify_scenarios.js
 */
const { ethers } = require("hardhat");

const U = (n) => ethers.parseUnits(String(n), 18); // n KMUT → 내부 단위
const K = (v) => ethers.formatUnits(v, 18);
let fail = 0;
function check(label, actual, expected) {
  const ok = String(actual) === String(expected);
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}: ${actual}${ok ? "" : `  (기대값 ${expected})`}`);
}
async function expectRevert(label, p, needle) {
  try { await p; fail++; console.log(`FAIL  ${label}: revert 되지 않음`); }
  catch (e) {
    const msg = (e.message || "") + " " + (e.errorName || "");
    const ok = msg.includes(needle);
    if (!ok) fail++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${label}: revert → ${needle}${ok ? "" : "  실제: " + msg.slice(0, 160)}`);
  }
}

async function main() {
  const [A, B, C] = await ethers.getSigners();
  const t = await ethers.deployContract("KMUToken", [1000n]);
  await t.waitForDeployment();
  const tB = t.connect(B), tA = t.connect(A);

  console.log("— S1");
  check("totalSupply (KMUT)", K(await t.totalSupply()), "1000.0");
  check("balanceOf(A) (KMUT)", K(await t.balanceOf(A.address)), "1000.0");
  check("balanceOfKMUT(A)", await t.balanceOfKMUT(A.address), "1000");

  console.log("— S2");
  await (await tA.transfer(B.address, U(100))).wait();
  check("A", K(await t.balanceOf(A.address)), "900.0");
  check("B", K(await t.balanceOf(B.address)), "100.0");

  console.log("— S3");
  await (await tA.approve(B.address, U(50))).wait();
  check("allowance(A,B)", K(await t.allowance(A.address, B.address)), "50.0");
  check("A 잔액 불변", K(await t.balanceOf(A.address)), "900.0");

  console.log("— S4");
  await (await tB.transferFrom(A.address, C.address, U(30))).wait();
  check("C", K(await t.balanceOf(C.address)), "30.0");
  check("A", K(await t.balanceOf(A.address)), "870.0");
  check("allowance(A,B)", K(await t.allowance(A.address, B.address)), "20.0");

  console.log("— S5");
  await expectRevert("transferFrom 30 (allowance 20)", tB.transferFrom(A.address, C.address, U(30)), "ERC20InsufficientAllowance");

  console.log("— S6");
  await expectRevert("B mint(B,10)", tB.mint(B.address, 10n), "OwnableUnauthorizedAccount");
  await (await tA.mint(B.address, 10n)).wait();
  check("B", K(await t.balanceOf(B.address)), "110.0");

  console.log("— S7");
  await (await tA.burn(10n)).wait();
  check("A", K(await t.balanceOf(A.address)), "860.0");
  check("totalSupply", K(await t.totalSupply()), "1000.0");

  console.log("— S8 (매우 큰 값 = uint256 최댓값)");
  await (await tA.approve(B.address, ethers.MaxUint256)).wait();
  await (await tB.transferFrom(A.address, C.address, U(800))).wait();
  check("A", K(await t.balanceOf(A.address)), "60.0");
  check("C", K(await t.balanceOf(C.address)), "830.0");
  const left = await t.allowance(A.address, B.address);
  console.log(`INFO  최댓값 승인 후 allowance 가 줄었나? ${left === ethers.MaxUint256 ? "줄지 않음(최댓값 그대로)" : "줄어듦: " + left}`);
  await (await tA.approve(B.address, 0n)).wait();
  check("회수 후 allowance", await t.allowance(A.address, B.address), "0");
  await expectRevert("회수 후 transferFrom 1", tB.transferFrom(A.address, C.address, 1n), "ERC20InsufficientAllowance");

  console.log("— (선택) 상한");
  await expectRevert("mint(A, 100000000)", tA.mint(A.address, 100000000n), "Exceeds maximum supply");

  console.log(fail === 0 ? "\n모두 통과" : `\n실패 ${fail}건`);
  process.exitCode = fail === 0 ? 0 : 1;
}
main().catch((e) => { console.error(e); process.exit(1); });
