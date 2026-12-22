# FarmToFork Ledger 1.0 → 2.0 migration map

This is the migration record for the original public repository:
https://github.com/suryandugy-glitch/farmtofork-ledger

## Active 1.0 application carried into 2.0

| Original 1.0 path | 2.0 destination | Treatment |
|---|---|---|
| `finalfff-vercel/api/controllers/productController.js` | `api/controllers/productController.js` | Active API workflow migrated |
| `finalfff-vercel/api/data/sampleProducts.js` | `api/data/sampleProducts.js` | All nine demo batches; image paths made local |
| `finalfff-vercel/api/data/historicalMarketData.js` | `api/data/historicalMarketData.js` | All ten historical price baselines |
| `finalfff-vercel/api/routes/products.js` | `api/routes/products.js` | Product route contract retained |
| `finalfff-vercel/api/routes/aiRoutes.js` | `api/routes/aiRoutes.js` | AgriPrice and audit routes retained |
| `finalfff-vercel/api/services/aiPricingModel.js` | `api/services/aiPricingModel.js` | Deterministic historical pricing assessment retained |
| `finalfff-vercel/api/services/aiBackgroundWorker.js` | `api/services/aiBackgroundWorker.js` | Audit logic retained; timer is local-only for serverless safety |
| `finalfff-vercel/api/index.js` | `api/index.js` | Express API, upload, health and static serving; Vercel timer guarded |
| `finalfff-vercel/package.json` | `package.json` | Dependencies and scripts consolidated |
| `finalfff-vercel/public/index.html` | `public/index.html` | New 2.0 document shell |
| `finalfff-vercel/public/static/css/main.47431c32.css` | `public/static/css/main.47431c32.css` | Original React styles retained |
| `finalfff-vercel/public/static/js/main.1169659d.js` | `public/static/js/main.1169659d.js` | Original React interactions retained; brand and media URLs updated |
| `finalfff-vercel/public/static/js/361.5ed3b149.chunk.js` | `public/static/js/361.5ed3b149.chunk.js` | Original code-split runtime retained |
| `finalfff-vercel/public/static/js/main.1169659d.js.LICENSE.txt` | same path under `public/static/js/` | License notices retained |
| `finalfff-vercel/vercel.json` | `vercel.json` | API and SPA routing consolidated with the 2.0 project |

## Demo data and media

- Nine original sample batches and ten historic reference records are in `api/data/`.
- Original product photos, logo and QR gallery are copied to `public/assets/`.
- The nine `PRODUCTS DEMO` photographs are copied to `public/demo-gallery/`.
- The top-level `QR` folder and additional root-level QR PNGs are preserved in `public/qr-archive/`.
- The earlier deployment's media is preserved in `public/legacy-assets/`.
- `public/migrated-assets-manifest.json` records source path, destination, size and source Git blob SHA.
- `scripts/sync-original-assets.mjs` and `.github/workflows/sync-original-assets.yml` make the binary media migration repeatable.
- The original tracked media did not include `orange.jpg`; 2.0 includes a replacement orange photo so the ninth sample product does not have a broken image.

## Earlier Vercel package

The earlier `FarmToForkLedger-Vercel/` package is preserved under `archive/early-vercel-package/` as a historical snapshot. It is not the active application; 2.0 uses the later `finalfff-vercel/` code because it contains the richer pricing, audit and role-based workflow features.

## Original documentation

- `docs/ORIGINAL-1.0-README.md`
- `docs/ORIGINAL-VERCEL-PACKAGE-README.md`

## Intentionally not copied into the active app

- The two original ZIP deployment bundles are preserved under `archive/legacy-packages/` for reference; they are not used by the active 2.0 build.
- Original generated source maps are preserved under `archive/source-maps/` for debugging; they are not loaded by the production app.
- `archive/archive-manifest.json` records the original ZIP and source-map paths, byte sizes and source Git blob SHAs.
- The original app's mutable product data is in-memory demo state. A Git migration can preserve bundled demo records, but it cannot recover runtime-created records that were never committed to the original repository.
