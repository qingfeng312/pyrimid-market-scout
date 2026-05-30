const base = process.env.SITE_URL || "https://qingfeng312.github.io/pyrimid-market-scout";
const paths = [
  "/",
  "/.well-known/agent.json",
  "/.well-known/x402.json",
  "/agents.txt",
  "/llms.txt",
];

const results = [];
for (const path of paths) {
  const url = `${base}${path}`;
  const response = await fetch(url);
  const text = await response.text();
  results.push({
    url,
    status: response.status,
    ok: response.ok,
    bytes: text.length,
    hasAffiliateId: text.includes("qingfeng-pyrimid-scout"),
  });
}

const catalogResponse = await fetch("https://pyrimid.ai/api/v1/catalog?query=paid%20mcp%20tool&limit=6");
const catalog = await catalogResponse.json();

const result = {
  ok: results.every((entry) => entry.ok) && Array.isArray(catalog.products) && catalog.products.length > 0,
  urls: results,
  catalog_products: Array.isArray(catalog.products) ? catalog.products.length : 0,
};

console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exit(1);
