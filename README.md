# FarmToFork Ledger 2.0

**From farm to fork, with proof.** A refreshed UI/UX release of the original FarmToFork Ledger. Version 2.0 restores the complete 1.0 React application, API workflows, bundled sample batches, historical price baselines, product media and QR demo assets, while introducing a redesigned responsive visual system.

## What is carried forward from 1.0

- Nine clearly labelled, synthetic Indian supply-chain demo batches: Shimla apples, Baramati eggs, Nashik tomatoes, frozen Ratnagiri mango pulp, Karnal milk, Sundarbans honey, Mahabaleshwar strawberries, Nilgiri goat cheese and Nagpur oranges. Each record includes a unit, quantity, farm/location, batch ID, indicative price split, sample verification history and audit events.
- Ten synthetic price-reference profiles with explicit units and seasonal multipliers. Observation counts are set to zero because these are illustrative test inputs, not collected market observations.
- Product catalogue, product detail views, search and category/status filters.
- QR generation, demo QR gallery, camera scanning and image-based QR decoding.
- Batch traceability, farm origin, harvest information, certifications, product photos and price breakdowns.
- Role-based demo portals for Consumer, Farmer, Food-safety Reviewer (demo), Aggregator and Retailer.
- Draft creation/editing/deletion, product validation and data mismatch warnings.
- Simulated food-safety reviewer submission, approval/correction workflow and downstream supply-chain handoff verification.
- Verification history, audit logs, batch status and consumer-facing provenance details.
- AgriPrice pricing assessment: historical baseline matching, seasonal adjustment, farmer share, margin checks, fairness score, warnings and plain-language guidance.
- AI audit dashboard, manual audit trigger, recent audit logs, historical-vs-current comparison and raw baselines.
- Product image upload endpoint (5 MB maximum; image data is returned as a data URL).
- English/Spanish language toggle and light/dark theme preference.

The product photos, logo, QR gallery, nine product-demo photographs and legacy QR files are copied into this repository under `public/assets/`, `public/demo-gallery/`, `public/qr-archive/` and `public/legacy-assets/`. A source-to-destination manifest is generated at `public/migrated-assets-manifest.json`. Product and benchmark demo records are bundled under `api/data/`.

## 2.0 UI/UX changes

- Cellar Studio-inspired editorial brutalism: warm paper surfaces, ink-black outlines, sage/lime accents, expressive typography, sharp bento cards and offset shadows.
- Updated typography, spacing, surface hierarchy, cards, forms, modals, filters and action controls.
- Responsive layouts for desktop, tablet and mobile.
- Stronger focus-visible states and reduced-motion support.
- Original React interactions and API route contracts retained.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm start
```

Open http://localhost:5001.

Run API regression tests:

```bash
npm test
```

## Deploy on Vercel

1. Import `suryandugy-glitch/farmtofork-ledger-2.0` into Vercel.
2. Set the project root to `/`.
3. Use the included `vercel.json` configuration.
4. Deploy.
5. Verify `/api/health`, `/api/products`, `/api/ai/status` and the home page.

No third-party API key is required for the bundled demo experience.

## API reference

### Health and uploads

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/upload` | Upload an image using multipart field `image` |

### Products

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | List product batches |
| GET | `/api/products/:qrCode` | Get a batch by QR code |
| GET | `/api/products/search?q=...` | Search batches |
| POST | `/api/products/validate` | Validate product fields |
| POST | `/api/products` | Create a draft |
| PUT | `/api/products/:qrCode` | Update a draft |
| DELETE | `/api/products/:qrCode` | Delete an eligible draft |
| POST | `/api/products/:qrCode/submit-usda` | Submit to simulated review |
| POST | `/api/products/:qrCode/usda-review` | Record simulated approval/correction |
| POST | `/api/products/:qrCode/verify` | Verify aggregator/retailer handoff |

### AI and pricing

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/ai/status` | Audit worker status and recent logs |
| POST | `/api/ai/evaluate` | Evaluate submitted pricing |
| POST | `/api/ai/trigger-run` | Run an audit pass on demand |
| GET | `/api/ai/historical-comparison` | Compare sample ledger batches with historical baselines |
| GET | `/api/ai/historical-baselines` | Return all bundled historical reference records |

Role-dependent demo requests use the `x-user-role` header (farmer, consumer, usda, aggregator or retailer). This is a demo-only role selector, not secure authentication.

## Important data and production notes

- **Bundled demo data:** The nine sample products and ten historical baselines are demonstration records, not live farm records or a verified government market feed.
- **Ephemeral writes:** The original 1.0 implementation stores product changes in process memory. This preserves the original demo behavior, but records created or changed at runtime can disappear when a serverless instance is recycled and may not be shared across instances. Connect a persistent database before using real records.
- **Demo authorization:** The `x-user-role` header can be forged by a client. Add real authentication and server-side authorization before exposing write operations publicly.
- **Simulated review:** The food-safety review step is an application demonstration only. It is not connected to FSSAI or any government review system; the legacy API role key remains `usda` for compatibility.
- **AI wording:** AgriPrice is a deterministic, rule-based pricing assessment against bundled historical reference data, not a trained ML model or live price prediction service.
- **Background worker:** A recurring audit timer runs only in local development. Vercel serverless functions are ephemeral, so the dashboard uses an on-demand audit trigger there. Use a scheduled job/worker for continuous production audits.
- **Blockchain-style identifiers:** Hash fields and audit concepts in the sample data are illustrative; this release does not write to a blockchain.
- **Image assets:** The asset-sync script downloads the original tracked image assets and QR artwork into 2.0. The orange product image was missing from the original tracked asset directories, so the sync script supplies a clearly documented replacement image. The generated manifest records source paths and file hashes.

## Migration audit\n\nSee [`docs/MIGRATION-MAP.md`](docs/MIGRATION-MAP.md) for the file-by-file 1.0 → 2.0 migration record.\n\n## Archived build artifacts\n\nBoth original ZIP deployment bundles and the generated CSS/JavaScript source maps are preserved under `archive/` with a source manifest. They are historical snapshots, not used by the active 2.0 application.\n\n## Original 1.0 documentation\n\nThe complete original README and Vercel deployment instructions are preserved in [`docs/ORIGINAL-1.0-README.md`](docs/ORIGINAL-1.0-README.md) and [`docs/ORIGINAL-VERCEL-PACKAGE-README.md`](docs/ORIGINAL-VERCEL-PACKAGE-README.md).\n\n## Project structure

```text
api/
  controllers/productController.js
  data/sampleProducts.js
  data/historicalMarketData.js
  routes/products.js
  routes/aiRoutes.js
  services/aiPricingModel.js
  services/aiBackgroundWorker.js
  index.js
public/
  index.html
  static/css/                 # original React CSS + 2.0 theme layer
  static/js/                  # original compiled React application\n  assets/                     # migrated original product photos, logo and QR gallery\n  demo-gallery/               # original product demo photos\n  qr-archive/                 # original QR image archive\n  legacy-assets/              # original earlier deployment media\nscripts/\n  sync-original-assets.mjs    # reproducible original asset migration
test/
  app.test.js
```

Original project: https://github.com/suryandugy-glitch/farmtofork-ledger
Version 2.0: https://github.com/suryandugy-glitch/farmtofork-ledger-2.0

Created by Suryandu Ganguly.


## Demo data and pricing disclaimer

The bundled catalogue and reference-price profiles are synthetic examples created for interface demonstrations and automated tests. They are not live mandi/APMC prices, verified supplier records, official certifications, or independently authenticated inspection results. Price units are recorded per kg, litre, tray, jar, punnet or wheel as applicable; do not compare values across unlike units. The demo workflow uses simulated reviewer and handoff events. No real FSSAI approval, sensor telemetry, or on-chain transaction is represented by these sample records.
