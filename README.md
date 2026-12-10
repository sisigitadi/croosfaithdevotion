# croosfaithdevotion

## Status proyek

**Tahap: Pre-production.** Domain GitHub Pages tidak melayani katalog atau transaksi. `index.html` adalah halaman status yang mengarah ke runtime Google Apps Script. Backend transaksi tetap menggunakan `google.script.run` dan Google Sheets, tanpa fallback `MockDB`.

Revisi pre-production sudah dipublikasikan ke GitHub Pages dan deployment Web App Apps Script. Commit GitHub: `10bb0d78`. Deployment Web App: versi 3 pada URL yang sama. Google Sheets tidak ditulis atau dibersihkan.

- **Domain:** [croosfaithdevotion.com](https://croosfaithdevotion.com/)
- **Repository:** [sisigitadi/croosfaithdevotion](https://github.com/sisigitadi/croosfaithdevotion)
- **Database:** [Google Sheets](https://docs.google.com/spreadsheets/d/1OQLXPtI__Sd4RpePd6ME_wPt8Q0R6uqCsDVQWpVOTdo/edit)
- **Apps Script:** [Editor](https://script.google.com/u/0/home/projects/1kGWKRVrlIHxsuWOAm84rkrS2CloMLD-Lg-rLVUGET-s8bN9lkm3QkIC8/edit)
- **Web App:** [Runtime pre-production](https://script.google.com/macros/s/AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C/exec)

## Runtime dan database

- `index.html` serves the static pre-production status page on GitHub Pages.
- `storefront.html` is the Apps Script HTML Service interface and is deployed with `code.gs`.
- `code.gs` is the server API. `setup.gs` creates or appends schema headers and inserts only neutral settings for new keys.
- The setup process does not seed example products, customers, orders, returns, campaigns, coupons, or telemetry events.
- `PREPRODUCTION_MODE` defaults to `TRUE`. `createOrder` rejects new orders while this flag is enabled.
- Existing spreadsheet rows are preserved. The source does not delete old rows, so copied sample rows may still be present and need owner review before a public launch.

## Deployment checklist

1. Review old rows in the connected spreadsheet and identify which catalog/configuration records are approved business data. Do not use demo orders or events as operational analytics.
2. Set real WhatsApp contacts, shipping rules, product catalog, staff accounts, payment workflow, and policies before accepting orders.
3. The status page is published at the domain. Confirm the domain still shows the status page and no cached old PWA storefront.
4. The bound Apps Script project is synced and Web App deployment version 3 is active. Verify public status and internal `?admin=1` separately.
5. Keep `PREPRODUCTION_MODE=TRUE` through UAT. Turn it off only after owner approval and verification of configuration, roles, shipping, payment proof storage, and order persistence.
6. Verify the public page and Apps Script runtime separately. Do not treat a successful static page response as evidence that Sheets transactions work.

## Project specification

The existing feature blueprint, schema, and operational design remain documented in [PRD.md](PRD.md). Current pre-production overrides in [AGENTS.md](AGENTS.md) supersede any older instructions that require `MockDB` or sample commerce data.
