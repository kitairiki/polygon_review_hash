const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const { keccak256, toUtf8Bytes } = require("ethers");

function loadRows(csvPath) {
  const csv = fs.readFileSync(csvPath);
  return parse(csv, {
    columns: true,
    skip_empty_lines: true,
  });
}

function normalizeRow(row) {
  return Object.keys(row).reduce((acc, key) => {
    acc[key.trim().toLowerCase()] = row[key];
    return acc;
  }, {});
}

const hashComment = (comment) =>
  keccak256(toUtf8Bytes(comment.replace(/\r\n/g, "\n")));

async function main() {
  const inputPath =
    process.argv[2] || path.join("origin_dataset", "Review_best.csv"); // ここをハッシュ化したいファイルに書き換える
  const outputPath = process.argv[3] || path.join("dataset", "Review_best.csv"); // ここをハッシュ化したファイルの出力先に書き換える

  const rows = loadRows(inputPath);
  if (!rows.length) throw new Error("No rows found in input CSV.");

  const hashed = rows.map((row, index) => {
    const normalized = normalizeRow(row);
    const id = normalized.id?.toString().trim();
    const comment = normalized.comment;

    if (!id) {
      throw new Error(`Row ${index + 2}: missing id`);
    }
    if (comment === undefined || comment === null) {
      throw new Error(`Row ${index + 2}: missing comment`);
    }

    return { id, hash: hashComment(comment) };
  });

  const header = "id,hash";
  const body = hashed.map(({ id, hash }) => `${id},${hash}`).join("\n");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${header}\n${body}\n`);

  console.log(
    `✅ ${hashed.length}件のコメントをハッシュ化しました → ${outputPath}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
