# PRD traceability checklist

Status is based on source implementation, not a claim of successful runtime verification.

| PRD requirement | Implementation location | Verification status |
|---|---|---|
| Company landing page, categories, industries, capabilities, enquiry and navigation | `client/src/App.jsx` Landing component; `POST /api/enquiries` | Implemented in source; runtime not verified |
| Employee portal without login | `/employee`, `client/src/App.jsx` | Implemented in source; runtime not verified |
| Inventory search, roll count and metres | `GET /api/products`; portal Inventory section | Implemented in source; runtime not verified |
| Individual roll ID and remaining length | `server/src/models.js` Roll; Rolls section | Implemented in source; runtime not verified |
| Receive stock with vendor and purchase details | `POST /api/stock/receive` | Implemented in source; runtime not verified |
| Live cutting preview and over-cut prevention | Cut workbench UI; `POST /api/rolls/:id/cut` | Implemented in source; runtime not verified |
| Transaction history | Transaction model and `GET /api/transactions` | Receipts/cuts/damage implemented; runtime not verified |
| Admin dashboard totals, inventory value and low-stock | `GET /api/dashboard`; Admin overview | Implemented in source; runtime not verified |
| Add/edit/deactivate products | Product API; Admin Products section | Add/edit/deactivate included; runtime not verified |
| Vendor management | Vendor API; Admin Vendors section | Add/list included; purchase relationship recorded; runtime not verified |
| Damaged stock excluded from available stock | Roll damage endpoint and status filter | Implemented in source; runtime not verified |
| 200+ products | `server/src/seed.js` | Seed script creates 200 products; not executed here |
| Search, validation, error handling, responsive design | API validation; React forms; `client/src/styles.css` | Implemented in source; manual verification needed |
| CSV export | `/api/export/inventory.csv`, `/api/export/transactions.csv` | Implemented in source; runtime not verified |
| SEO metadata, sitemap and robots | `client/index.html`, `client/public/` | Included; domain must be replaced |
| Analytics/Search Console setup guidance | `README.md` | Configuration guidance included; IDs/domain must be supplied |
| Automated backend tests | `server/test/logic.test.js` | Basic pure-logic tests included; run with `npm test` |
| QR scanning and full per-roll movement explorer | Roll IDs and roll transaction history API | QR scanning and dedicated per-roll timeline are not fully implemented |
| Analytics charts and detailed vendor purchase-history screen | Dashboard API/UI | Not fully implemented in this starter package |
