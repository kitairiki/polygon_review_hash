const fs = require("fs");
const { parse } = require("csv-parse/sync");
const hre = require("hardhat");

const CONTRACT = process.env.CONTRACT_ADDR; // コントラクトアドレス

function readCsv(path) {
  const rows = parse(fs.readFileSync(path), {
    columns: true,
    skip_empty_lines: true,
  });
  const ids = rows.map((r) => Number(r.id)); // idを数値化
  const hashes = rows.map((r) => r.hash.trim()); // hash列
  return { ids, hashes };
}

async function main() {
  if (!CONTRACT) throw new Error("CONTRACT_ADDR not set in .env");

  const { ids, hashes } = readCsv("dataset/100027.csv"); // ← ファイルパスをここに指定

  console.log(`📦 ${ids.length}件の口コミハッシュを送信します...`);

  // コントラクト接続
  const c = await hre.ethers.getContractAt("ReviewHashLogger", CONTRACT);

  // 一括送信（必要ならチャンク分割）
  const chunk = 200;
  for (let i = 0; i < ids.length; i += chunk) {
    const idsChunk = ids.slice(i, i + chunk);
    const hashesChunk = hashes.slice(i, i + chunk);
    const tx = await c.logHashes(idsChunk, hashesChunk);
    console.log(`🚀 Tx送信中 (${i}〜${i + idsChunk.length - 1}) → ${tx.hash}`);
    await tx.wait();
  }

  console.log("✅ 全ての口コミハッシュを送信しました。");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
