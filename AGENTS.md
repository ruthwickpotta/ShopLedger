# Repository Guidelines

## Project Structure & Module Organization

This repository is a small CommonJS Node/Express POS app. `server.js` wires the app and mounts routers; `config.js` contains shop, GST, coupon, and inventory settings. API endpoints live in `routes/`; business logic is in `lib/` (orders, inventory, ledger, pricing, tax, invoices, reporting, dates, coupons, and JSON storage). The browser UI is under `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the app’s persistent sample store. `docs/architecture.svg` documents the architecture. There is no test directory currently.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app on port 3000 by default; set `PORT` to choose another port.
- `npm test` is a placeholder that exits with “no test specified”; it does not run a test suite.
- There is no build, lint, or formatting script configured. Do not assume these checks exist; describe any manual verification in your change summary.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: two-space indentation, single-quoted strings, semicolons, and CommonJS `require`/`module.exports`. Use lowercase, descriptive filenames (for example, `inventory.js`) and camelCase function and variable names. Keep HTTP handling in route modules and reusable business rules in `lib/`. Preserve established JSON field names such as product `stock`/`reserved` and order-line `id`/`qty`.

## Testing Guidelines

No test framework or coverage requirement is configured. For behavior changes, add focused tests if introducing a test framework is in scope; otherwise document the manual cases checked. Be especially careful with inventory deductions/releases, Khata balance changes, coupon totals, and GST invoice calculations. Avoid using the committed `data/db.json` as a test fixture that gets mutated.

## Commit & Pull Request Guidelines

Recent history uses short, plain, descriptive lowercase subjects (for example, “support hsn gst slabs and coupon maxDiscount caps”); no stricter convention is evident. Use a concise imperative subject. A pull request should explain the behavior change, identify affected routes/modules, list verification performed, and include before/after screenshots for visible UI changes. Call out any `data/db.json` or configuration changes explicitly.

## Security & Configuration

Do not commit real customer data, credentials, or production database contents. `config.js` currently contains an admin key; treat it as sensitive and do not copy it into logs, screenshots, or documentation. Changes to persistent JSON data should be reviewed carefully and kept valid JSON.
