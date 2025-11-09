const hre = require("hardhat");

async function main() {
  // コントラクトを取得
  const Factory = await hre.ethers.getContractFactory("ReviewHashLogger");
  // デプロイ実行
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  console.log("✅ Deployed to:", await contract.getAddress());
}

// 実行
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
