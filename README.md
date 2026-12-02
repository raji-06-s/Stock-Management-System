# Motobond Industries — Inventory Management System

MERN application for tracking adhesive tape products, individual rolls, purchases, cuts, damaged stock and inventory movements.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Windows / VS Code setup
1. Extract this ZIP and open the project folder in VS Code.
2. Start MongoDB.
3. Copy `server/.env.example` to `server/.env` and adjust `MONGODB_URI` if required.
4. Open a terminal in the project root and run:
   ```bash
   npm install
   npm run install:all
   npm run seed
   npm run dev
   ```
5. Website: http://localhost:5173
6. Employee portal: http://localhost:5173/employee
7. Admin portal: http://localhost:5173/admin
8. API health check: http://localhost:5000/api/health

No login is required for either portal.

## Main API
- `GET /api/health`
- `GET /api/products?search=...`
- `POST /api/products`, `PUT /api/products/:id`, `PATCH /api/products/:id/deactivate`
- `GET /api/vendors`, `POST /api/vendors`
- `GET /api/rolls?search=...`, `POST /api/stock/receive`
- `POST /api/rolls/:id/cut`, `POST /api/rolls/:id/damage`
- `GET /api/transactions`, `GET /api/dashboard`
- `POST /api/enquiries`
- `GET /api/export/inventory.csv`, `GET /api/export/transactions.csv`

## SEO / deployment
`client/index.html` contains title, description and Open Graph metadata. `client/public/robots.txt` and `sitemap.xml` are included; replace `example.com` with your deployed domain before release. Configure Google Analytics by setting `VITE_GA_MEASUREMENT_ID` in `client/.env`. Add your real domain in Google Search Console and follow its verification instructions; no fabricated verification token is included. Set `VITE_API_URL` to your deployed API URL for production. Deploy the React `client` build to a static host, the Express `server` to a Node host, and use a protected MongoDB Atlas database.

## Data and testing notes
`npm run seed` resets the sample inventory collections and creates 200 products, 3 vendors and sample roll/receipt data. Do not run it against a production database. Roll lengths use metres. The backend rejects invalid and excessive cuts and records receipts, cuts and damage events. The application has not been executed against a live MongoDB instance in this packaging environment; run the setup steps and verify workflows locally before submitting.
