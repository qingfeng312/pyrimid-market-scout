const AFFILIATE_ID = "qingfeng-pyrimid-scout";
const CATALOG_URL = "https://pyrimid.ai/api/v1/catalog";
const SDK_URL = "https://esm.sh/@pyrimid/sdk@0.2.6/resolver?bundle";

const statusEl = document.querySelector("#status");
const cardsEl = document.querySelector("#cards");
const countEl = document.querySelector("#result-count");
const formEl = document.querySelector("#search-form");
const needEl = document.querySelector("#need");

let resolverReady = false;
let resolverName = "PyrimidResolver";
let catalog = [];

async function loadResolver() {
  try {
    const sdk = await import(SDK_URL);
    const resolver = new sdk.PyrimidResolver({ affiliateId: AFFILIATE_ID });
    resolverReady = Boolean(resolver);
    resolverName = sdk.PyrimidResolver?.name || resolverName;
  } catch (error) {
    resolverReady = false;
    console.warn("Pyrimid SDK import failed; catalog fallback remains active.", error);
  }
}

async function loadCatalog() {
  const response = await fetch(`${CATALOG_URL}?limit=50`, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Catalog request failed with HTTP ${response.status}`);
  }
  const data = await response.json();
  catalog = Array.isArray(data.products) ? data.products : [];
}

function scoreProduct(product, query) {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const haystack = [
    product.vendor_name,
    product.product_id,
    product.description,
    product.category,
    ...(product.tags || []),
  ]
    .join(" ")
    .toLowerCase();
  const hits = terms.filter((term) => haystack.includes(term)).length;
  const commissionBoost = Number(product.affiliate_bps || 0) / 10000;
  return hits * 10 + commissionBoost;
}

function formatPrice(product) {
  if (product.price_display) return product.price_display;
  const raw = Number(product.price_usdc || 0);
  if (!raw) return "Price unavailable";
  return `$${(raw / 1_000_000).toFixed(2)}`;
}

function render(products) {
  cardsEl.innerHTML = "";
  countEl.textContent = `${products.length} matches`;

  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";
    const affiliate = Number(product.affiliate_bps || 0) / 100;
    card.innerHTML = `
      <h3>${escapeHtml(product.vendor_name || product.product_id || "Pyrimid product")}</h3>
      <p>${escapeHtml(product.description || "No description provided.")}</p>
      <div class="card-meta">
        <div><span>Product</span><strong>${escapeHtml(product.product_id || "unknown")}</strong></div>
        <div><span>Price</span><strong>${escapeHtml(formatPrice(product))}</strong></div>
        <div><span>Network / asset</span><strong>${escapeHtml(product.network || "base")} / ${escapeHtml(product.asset || "USDC")}</strong></div>
        <div><span>Affiliate split</span><strong>${affiliate.toFixed(2)}%</strong></div>
        <div><span>Endpoint</span><strong>${escapeHtml(product.method || "GET")} ${escapeHtml(product.endpoint || "n/a")}</strong></div>
      </div>
      <span class="header-chip">X-Affiliate-ID: ${AFFILIATE_ID}</span>
    `;
    cardsEl.appendChild(card);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function recommend(query) {
  const ranked = [...catalog]
    .map((product) => ({ product, score: scoreProduct(product, query) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((entry) => entry.product);
  render(ranked);
  statusEl.textContent = `${resolverReady ? resolverName : "Catalog fallback"} live; ${catalog.length} products`;
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  recommend(needEl.value);
});

window.__pyrimidMarketScout = {
  affiliateId: AFFILIATE_ID,
  catalogUrl: CATALOG_URL,
  sdkUrl: SDK_URL,
  get productCount() {
    return catalog.length;
  },
  recommend,
};

await loadResolver();
await loadCatalog();
recommend(needEl.value);
