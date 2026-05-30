import { readFile } from "node:fs/promises";

const requiredFiles = [
  "index.html",
  "assets/app.js",
  ".well-known/agent.json",
  ".well-known/x402.json",
  "agents.txt",
  "llms.txt",
];

const contents = Object.fromEntries(
  await Promise.all(requiredFiles.map(async (file) => [file, await readFile(file, "utf8")]))
);

const checks = [
  ["sdk import", contents["assets/app.js"].includes("@pyrimid/sdk@0.2.6")],
  ["catalog api", contents["assets/app.js"].includes("https://pyrimid.ai/api/v1/catalog")],
  ["affiliate id", Object.values(contents).every((text) => text.includes("qingfeng-pyrimid-scout"))],
  ["payout wallet", Object.values(contents).some((text) => text.includes("0xe87b4889baeee4ed60a1b2bfc7b3a6a17bce4ad6"))],
  ["agent metadata url", contents[".well-known/agent.json"].includes("https://qingfeng312.github.io/pyrimid-market-scout/")],
];

const failed = checks.filter(([, ok]) => !ok);
const catalog = await fetch("https://pyrimid.ai/api/v1/catalog?limit=5").then((response) => response.json());

const result = {
  ok: failed.length === 0 && Array.isArray(catalog.products) && catalog.products.length > 0,
  sdk: "@pyrimid/sdk@0.2.6",
  affiliate_id: "qingfeng-pyrimid-scout",
  catalog_sample_products: Array.isArray(catalog.products) ? catalog.products.length : 0,
  checked_files: requiredFiles.length,
  failed: failed.map(([name]) => name),
};

console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exit(1);
