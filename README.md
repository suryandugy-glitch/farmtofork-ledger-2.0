# FarmToFork Ledger 2.0

**From farm to fork, with proof.** A refreshed UI/UX release of the original FarmToFork Ledger. Version 2.0 restores the complete 1.0 React application, API workflows, bundled sample batches, historical price baselines, product media and QR demo assets, while introducing a redesigned responsive visual system.

## What is carried forward from 1.0

- Nine bundled sample product batches: apples, eggs, tomatoes, mangoes, milk, honey, strawberries, cheese and oranges.
- Ten historical commodity price baselines, including seasonal factors, regional reference ranges and observation counts.
- Product catalogue, product detail views, search and category/status filters.
- QR generation, demo QR gallery, camera scanning and image-based QR decoding.
- Batch traceability, farm origin, harvest information, certifications, product photos and price breakdowns.
- Role-based demo portals for Consumer, Farmer, USDA Reviewer, Aggregator and Retailer.
- Draft creation/editing/deletion, product validation and data mismatch warnings.
- Simulated USDA submission, approval/correction workflow and downstream supply-chain handoff verification.
- Verification history, audit logs, batch status and consumer-facing provenance details.
- AgriPrice pricing assessment: historical baseline matching, seasonal adjustment, farmer share, margin checks, fairness score, warnings and plain-language guidance.
- AI audit dashboard, manual audit trigger, recent audit logs, historical-vs-current comparison and raw baselines.
- Product image upload endpoint (5 MB maximum; image data is returned as a data URL).
- English/Spanish language toggle and light/dark theme preference.

The original bundled product images and QR artwork remain linked to their original public GitHub asset files. Product and benchmark demo records are bundled in this repository under `api/data/`.

## 2.0 UI/UX changes

- New charcoal, warm-neutral and fresh-lime visual identity.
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
- **Simulated review:** The USDA-labelled step is an application demonstration only. It is not connected to or endorsed by the USDA.
- **AI wording:** AgriPrice is a deterministic, rule-based pricing assessment against bundled historical reference data, not a trained ML model or live price prediction service.
- **Background worker:** A recurring audit timer runs only in local development. Vercel serverless functions are ephemeral, so the dashboard uses an on-demand audit trigger there. Use a scheduled job/worker for continuous production audits.
- **Blockchain-style identifiers:** Hash fields and audit concepts in the sample data are illustrative; this release does not write to a blockchain.
- **Image assets:** Original 1.0 demo images and QR image files are referenced from the original public GitHub repository to avoid duplicating large binaries. Keep the source repository public or move these assets into a dedicated CDN/storage bucket.

## Project structure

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
  static/js/                  # original compiled React application
test/
  app.test.js
```

Original project: https://github.com/suryandugy-glitch/farmtofork-ledger
Version 2.0: https://github.com/suryandugy-glitch/farmtofork-ledger-2.0

Created by Suryandu Ganguly.
