require("dotenv").config();
const { ethers } = require("ethers");

async function main() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const block = await provider.getBlockNumber();
  console.log("✅ Polygon接続成功：最新ブロック番号 →", block);
}

main().catch(console.error);
