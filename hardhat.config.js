require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { RPC_URL_MAINNET, PRIVATE_KEY, POLYGONSCAN_API_KEY } = process.env;

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "berlin",
    },
  },
  networks: {
    polygon: {
      url: RPC_URL_MAINNET,
      accounts: [PRIVATE_KEY].filter(Boolean),
    },
  },
  etherscan: {
    // ✅ V2対応（共通APIキーを指定）
    apiKey: POLYGONSCAN_API_KEY,

    // ✅ V2 API対応URL設定
    customChains: [
      {
        network: "polygon",
        chainId: 137,
        urls: {
          apiURL: "https://api.etherscan.io/v2/api", // ← V2対応エンドポイント
          browserURL: "https://polygonscan.com",
        },
      },
    ],
  },
};
