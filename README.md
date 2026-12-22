# FarmToFork Ledger 2.0

A responsive agricultural traceability workspace for produce batch registration, QR lookup, supply-chain event history and AGMARKNET wholesale market prices. Built with Flask, SQLite and a responsive HTML/CSS/JavaScript interface.

Batch records are self-reported and are not independently verified.

## Run locally

1. Install Python 3.10+.
2. Install dependencies: `pip install -r requirements.txt`.
3. (Optional) Set `DATA_GOV_API_KEY` to your data.gov.in API key.
4. Run `python app.py`.
5. Open http://localhost:5001.\n\nRun the regression tests with `python -m unittest discover -v`.

## Deploy to Vercel

The repository includes `vercel.json`.

1. Open [Vercel New Project](https://vercel.com/new).
2. Import `suryandugy-glitch/farmtofork-ledger-2.0` from GitHub.
3. Keep the project root at `/` and use the included Vercel configuration.
4. Deploy the project.
5. In **Project → Settings → Environment Variables**, add:
   - `DATA_GOV_API_KEY`: your data.gov.in API key (required for live market-price requests).
   - `PUBLIC_URL`: your final HTTPS deployment URL (used when generating QR codes).
6. Redeploy after adding or changing environment variables.

Git pushes to the connected production branch will trigger future deployments.

## Current safeguards\n\n- API payloads are size-limited and validated server-side. Batch identifiers are checked before lookup, event history uses a foreign key, and database connections are closed after each request.\n- The UI includes responsive layouts, keyboard focus styles, reduced-motion support, readable empty/error states, and a remembered light/dark preference.\n- GitHub Actions runs the Python regression tests on pushes to `main` and on pull requests.\n\n## Important prototype limitations

- Vercel's `/tmp` filesystem is temporary. SQLite records are not durable and may disappear or differ across server instances. A green deployment or health check does not mean records are persistent. Connect a managed database (for example PostgreSQL) before real-world or multi-user use.
- There is no authentication or role-based access control yet. Do not expose this prototype to unrestricted public writes or enter sensitive information.
- AGMARKNET results are wholesale INR/quintal, not farm-gate prices. The live API requires a valid data.gov.in key; market data has not been independently verified.
- Batch and supply-chain event details are self-reported.

## Data source

[AGMARKNET daily commodity prices on data.gov.in](https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi).

Original project: https://github.com/suryandugy-glitch/farmtofork-ledger
