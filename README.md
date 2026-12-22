# FarmToFork Ledger 2.0

Prototype for produce batch traceability, QR lookup and AGMARKNET market prices. Python Flask and SQLite. Batch records are self-reported, not independently verified.

## Run locally
Install Python 3.10+, run `pip install -r requirements.txt`, set `DATA_GOV_API_KEY` to your data.gov.in API key, then `python app.py`. Open http://localhost:5001.

## Deploy
Vercel configuration included. Set DATA_GOV_API_KEY in project environment variables for live market data. Set PUBLIC_URL to the HTTPS deployment URL for QR codes. Vercel uses temporary /tmp SQLite storage: records may disappear or differ between instances. Migrate to a managed database before production. No authentication; do not enter sensitive information or use public writes in production.

## Data
Market feed: https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi . First 100 matching records; dates depend on reporting. Prices are wholesale INR/quintal, not farm-gate prices. No fabricated fallback. API key required; live feed not yet verified. Cached responses are labeled.

Original: https://github.com/suryandugy-glitch/farmtofork-ledger
