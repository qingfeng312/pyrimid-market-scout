# Pyrimid Market Scout

Pyrimid Market Scout is a small browser-based buyer-agent proof for MYA/Pyrimid job #20.

It imports the Pyrimid SDK resolver, queries the live Pyrimid catalog, ranks matching paid products for a buyer need, and exposes crawler-readable metadata for agent discovery.

## Public Proof

- Live page: `https://qingfeng312.github.io/pyrimid-market-scout/`
- Agent metadata: `https://qingfeng312.github.io/pyrimid-market-scout/.well-known/agent.json`
- x402 metadata: `https://qingfeng312.github.io/pyrimid-market-scout/.well-known/x402.json`
- `agents.txt`: `https://qingfeng312.github.io/pyrimid-market-scout/agents.txt`
- `llms.txt`: `https://qingfeng312.github.io/pyrimid-market-scout/llms.txt`

## Integration Details

- SDK import: `https://esm.sh/@pyrimid/sdk@0.2.6/resolver?bundle`
- Catalog API: `https://pyrimid.ai/api/v1/catalog`
- Affiliate id: `qingfeng-pyrimid-scout`
- Base USDC payout wallet: `0xe87b4889baeee4ed60a1b2bfc7b3a6a17bce4ad6`

## Verification

```bash
npm run check
npm run smoke
```
