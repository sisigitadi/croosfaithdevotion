# croosfaithdevotion

## Status proyek

**Tahap: Pre-production, storefront terbuka untuk uji klien.** Domain mengarahkan pengunjung ke etalase publik di Google Apps Script. Klien dapat meninjau katalog, keranjang, dan validasi checkout. Backend tetap menolak pencatatan order selama test mode aktif, tanpa fallback `MockDB`.

Storefront pre-production terbuka untuk klien melalui domain dan Web App Apps Script versi 4. Checkout tetap terkunci. Google Sheets tidak ditulis atau dibersihkan.

- **Domain:** [croosfaithdevotion.com](https://croosfaithdevotion.com/)
- **Repository:** [sisigitadi/croosfaithdevotion](https://github.com/sisigitadi/croosfaithdevotion)
- **Database:** [Google Sheets](https://docs.google.com/spreadsheets/d/1OQLXPtI__Sd4RpePd6ME_wPt8Q0R6uqCsDVQWpVOTdo/edit)
- **Apps Script:** [Editor](https://script.google.com/u/0/home/projects/1kGWKRVrlIHxsuWOAm84rkrS2CloMLD-Lg-rLVUGET-s8bN9lkm3QkIC8/edit)
- **Web App:** [Runtime pre-production](https://script.google.com/macros/s/AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C/exec)

## Runtime dan database

- `index.html` forwards visitors to `?view=home` on the public Apps Script runtime and removes stale service workers.
- `storefront.html` is the public Apps Script HTML Service storefront. The admin login is still separately protected by RBAC.
- `code.gs` is the server API. `setup.gs` creates or appends schema headers and inserts only neutral settings for new keys.
- The setup process does not seed example products, customers, orders, returns, campaigns, coupons, or telemetry events.
- The storefront shows a pre-production test notice. `CROOSFAITH_CLIENT_TEST_MODE` locks `createOrder` even if an old Settings row contains a different value.
- Existing spreadsheet rows are preserved. The source does not delete old rows, so copied sample rows may still be present and need owner review before a public launch.

## Deployment checklist

1. Review old rows in the connected spreadsheet and identify which catalog/configuration records are approved business data. Do not use demo orders or events as operational analytics.
2. Set real WhatsApp contacts, shipping rules, product catalog, staff accounts, payment workflow, and policies before accepting orders.
3. The domain forwards visitors to the public storefront. Confirm the client test notice is visible and no cached old PWA storefront appears.
4. The bound Apps Script project serves the public storefront. Verify the normal `?view=home` route and protected `?admin=1` route separately.
5. Keep `CROOSFAITH_CLIENT_TEST_MODE` enabled through UAT. Only unlock order creation after owner approval and verification of configuration, roles, shipping, payment proof storage, and order persistence.
6. Verify the public page and Apps Script runtime separately. Do not treat a successful static page response as evidence that Sheets transactions work.

## Project specification

The existing feature blueprint, schema, and operational design remain documented in [PRD.md](PRD.md). Current pre-production overrides in [AGENTS.md](AGENTS.md) supersede any older instructions that require `MockDB` or sample commerce data.
