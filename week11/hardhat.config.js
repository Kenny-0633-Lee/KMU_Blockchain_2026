// week11/hardhat.config.js
// week09와 같은 설정 (Hardhat v2, solc 0.8.28, 로컬 체인 ID 31337)
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.28",
  networks: {
    hardhat: { chainId: 31337 },
  },
};
