# week11 — KMUToken(ERC-20) + ethers.js (Hardhat 로컬 노드)

실습 1은 Remix(브라우저), 실습 2는 이 폴더의 Hardhat 프로젝트에서 진행합니다.
macOS 터미널 / Windows PowerShell / Git Bash 모두 같은 명령입니다. (경로 구분자만 다름)

## 준비 (수업 전 1회, 인터넷 필요)
```bash
cd week11
npm install
npx hardhat compile      # 최초 1회 컴파일러 다운로드 때문에 인터넷이 필요합니다
```

## 실행 (터미널 2개)
```bash
# 터미널 ① — 로컬 노드 (끄지 않음)
npx hardhat node

# 터미널 ② — 배포 후 읽기/쓰기
npx hardhat run scripts/deploy_kmut.js --network localhost
node scripts/read_kmut.js            # Windows PowerShell: node scripts\read_kmut.js
```

## 교수 리허설용
```bash
npx hardhat run scripts/verify_scenarios.js   # Notion 실습 1 의 S1~S8 예상 결과를 자동 검증
```

## 참고
- `contracts/KMUToken.sol` 은 상위 `week11/KMUToken.sol`(Remix용)과 import 두 줄만 다릅니다.
- 노드를 재시작하면 배포한 컨트랙트와 잔액이 사라집니다. 다시 deploy_kmut.js 를 실행하세요.
- `npm audit fix --force` 는 실행하지 마세요. 버전이 바뀌어 실습이 깨질 수 있습니다.
