const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const hre = require("hardhat");

const CONTRACT = process.env.CONTRACT_ADDR; // コントラクトアドレス

function readCsv(filePath) {
  const rows = parse(fs.readFileSync(filePath), {
    columns: true,
    skip_empty_lines: true,
  });
  const ids = rows.map((r) => Number(r.id)); // idを数値化
  const hashes = rows.map((r) => r.hash.trim()); // hash列
  return { ids, hashes };
}

async function main() {
  if (!CONTRACT) throw new Error("CONTRACT_ADDR not set in .env");

  // 🔧 ファイルパスを指定
  const csvPath = "dataset/Review_best.csv";
  // 🔧 ファイル名だけ取り出す（拡張子なし）
  const fileBaseName = path.basename(csvPath, ".csv");

  const { ids, hashes } = readCsv(csvPath);
  console.log(`📦 ${ids.length}件の口コミハッシュを送信します (${fileBaseName})...`);

  // コントラクト接続
  const c = await hre.ethers.getContractAt("ReviewHashLogger", CONTRACT);

  // 一括送信（必要ならチャンク分割）
  const chunk = 9999;
  for (let i = 0; i < ids.length; i += chunk) {
    const idsChunk = ids.slice(i, i + chunk);
    const hashesChunk = hashes.slice(i, i + chunk);

    const tx = await c.logHashes(idsChunk, hashesChunk);
    console.log(`🚀 Tx送信中 (${i}〜${i + idsChunk.length - 1}) → ${tx.hash}`);
    await tx.wait();

    // ✅ 日付を YYYY-MM-DD 形式に整形
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0]; // "2025-11-09"

    // ✅ 日付, ファイル名, PolygonScan URL を出力
    fs.appendFileSync(
      "batch_log.csv",
      `${dateStr},${fileBaseName},https://polygonscan.com/tx/${tx.hash}\n`
    );
  }

  console.log("✅ 全ての口コミハッシュを送信しました。");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
