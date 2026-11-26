# KMUToken 시연 화면 (교수 시연용)

Hardhat 로컬 노드 + 브라우저 한 장짜리 화면. 추가 설치 없음(Node.js 내장 모듈, 이미 설치된 ethers 사용).
서명은 Hardhat 테스트 계정(#0 = A, #1 = B, #2 = C)이 자동으로 합니다. (MetaMask 연결은 이후 확장 항목)

## 실행 순서 (macOS 터미널 / Windows PowerShell / Git Bash 동일)

```bash
cd week11
npm install            # 최초 1회
npx hardhat compile    # 최초 1회 (ABI 산출물 생성)

# 터미널 ①
npx hardhat node

# 터미널 ② (배포 후 화면 서버 실행)
npx hardhat run scripts/deploy_kmut.js --network localhost
node scripts/serve_frontend.js          # Windows PowerShell: node scripts\serve_frontend.js
```

브라우저에서 http://localhost:3000 을 엽니다.

## 화면 구성
1. 대시보드: A/B/C 잔액, totalSupply, allowance 표(owner × spender)
2. 직접 호출: transfer / approve / transferFrom / mint / burn (Remix 입력칸과 같은 역할, 실제 전달되는 값 표시)
3. 시나리오 S1~S8: `다음 단계 ▶` 또는 `전체 자동 실행`. 예상 ↔ 실제 비교
4. 이벤트·오류 로그: Transfer/Approval/TokensMinted/TokensBurned, revert 오류 이름과 인자

## 참고
- `처음부터 (새로 배포)` = Remix에서 Deploy를 다시 누르는 것과 같습니다 (A에게 1000 KMUT).
- 노드를 껐다 켜면 컨트랙트가 사라집니다. 화면이 자동으로 새로 배포합니다.
- 포트 변경: `PORT=3100 node scripts/serve_frontend.js` (PowerShell: `$env:PORT=3100; node scripts\serve_frontend.js`)
- 서버는 127.0.0.1에만 열리며, 허용된 5개 경로 외에는 파일을 내보내지 않습니다.
