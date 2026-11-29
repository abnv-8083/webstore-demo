# ATELIER 09 — Contemporary Fashion E-Commerce Platform

A complete full-stack fashion e-commerce demo built for **ATELIER 09** — a contemporary menswear & womenswear label featuring an editorial warm-ivory design system, full shopping & cart workflows, JWT authentication, backend-authoritative pricing, Razorpay Test Mode integration, and a role-protected Admin Studio Dashboard.

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router DOM, Tailwind CSS, Redux Toolkit, Axios, Lucide React
- **Backend:** Node.js, Express.js (MVC), MongoDB + Mongoose, JWT, bcryptjs, Multer, Razorpay Node SDK

---

## Project Structure

```text
Webstore/
├── client/                  # React + Vite frontend
│   ├── public/images/       # Verified editorial & product photography
│   └── src/
│       ├── components/      # Reusable UI, layout, product & cart components
│       ├── pages/           # Storefront, checkout, account, and admin pages
│       ├── services/        # Axios API client and domain services
│       ├── store/           # Redux Toolkit slices (auth, cart, wishlist, ui)
│       └── utils/           # Formatting, constants, recently-viewed helpers
└── server/                  # Express.js MVC backend
    ├── config/              # MongoDB & Razorpay client config
    ├── controllers/         # Auth, products, cart, orders, admin, newsletter, upload
    ├── middleware/          # JWT protect, RBAC authorize, upload, error handling
    ├── models/              # Mongoose schemas (User, Product, Order, Coupon, Newsletter)
    ├── routes/              # Modular Express routes
    ├── seed/                # Demo dataset & CLI seeder
    └── utils/               # Authoritative pricing & address validators
```

---

## Prerequisites

- **Node.js** v18+ (tested on v24.13.0)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas connection URI

---

## Setup & Installation

1. **Install dependencies** (root, server, and client):
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. **Configure environment variables:**
   Copy the example files and fill in your values:
   - `server/.env` (from `server/.env.example`):
     ```env
     PORT=5000
     MONGO_URI=mongodb://127.0.0.1:27017/atelier09_webstore
     JWT_SECRET=replace_with_a_strong_random_secret
     RAZORPAY_KEY_ID=
     RAZORPAY_KEY_SECRET=
     CLIENT_URL=http://localhost:5173
     ```
   - `client/.env` (from `client/.env.example`):
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```

3. **Seed the database** (23 products across 8 categories, coupons, demo customer & admin accounts, sample orders):
   ```bash
   npm run seed
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

---

## Demo Accounts & Coupon Codes

> These credentials are created by `npm run seed` for local demo presentation only.

- **Admin Account:**
  - Email: `admin@atelier09.demo`
  - Password: `AtelierAdmin@2026`
  - Admin Dashboard URL: `http://localhost:5173/admin`

- **Customer Account:**
  - Email: `arjun@atelier09.demo`
  - Password: `Customer@2026`

- **Demo Coupon Codes:**
  - `WELCOME10` — 10% discount
  - `FIRST15` — 15% discount (minimum subtotal ₹1,499)

- **Shipping Policy:**
  - Free express shipping on orders with subtotal **₹1,999 or above**; flat **₹149** below ₹1,999.

---

## Razorpay Test Mode Configuration

ATELIER 09 integrates Razorpay strictly in **Test Mode** with server-side order creation and cryptographic HMAC SHA-256 signature verification (`crypto.timingSafeEqual`). Secret keys never leave the backend.

### Obtaining & Configuring Test Keys
1. Sign in to the [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Toggle **Test Mode** ON in the top/sidebar environment switch.
3. Go to **Account & Settings → API Keys → Generate Test Key**.
4. Copy the generated `Key Id` (`rzp_test_...`) and `Key Secret` into `server/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_test_key_secret
   ```
5. Restart the backend server (`npm run server` or `npm run dev`).

### Behavior When Test Keys Are Not Configured
If `RAZORPAY_KEY_ID` or `RAZORPAY_KEY_SECRET` are omitted, the checkout page explicitly displays a **Demo Configuration Notice** on the Razorpay option instead of faking a payment, and Cash on Delivery (COD) remains fully operational to demonstrate end-to-end checkout, stock deduction, order confirmation, and Admin order management.

### Webhook Verification (Optional)
Set `RAZORPAY_WEBHOOK_SECRET` in `server/.env` to enable signature-verified `payment.captured` webhooks at `POST /api/orders/webhook/razorpay`.

---

## Production Hosting (MongoDB Atlas + Render + Vercel)

This repository includes production configurations for **MongoDB Atlas** (database), **Render** ([render.yaml](render.yaml) for the Express API + WebSocket server), and **Vercel** ([client/vercel.json](client/vercel.json) and root [vercel.json](vercel.json) with React Router SPA rewrites).

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster in MongoDB Atlas.
2. Under **Database Access**, create a database user (`readWriteAnyDatabase` or `readWrite` on `atelier09_webstore`).
3. Under **Network Access**, allow access from Render (`0.0.0.0/0`, or dedicated outbound IPs if on a paid Render plan).
4. Copy the driver connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/atelier09_webstore?retryWrites=true&w=majority`). URL-encode any special characters in the password.

### 2. Push Code to GitHub
Render deploys directly from Git:
```bash
git init
git add .
git commit -m "Prepare ATELIER 09 for Render, Vercel, and Atlas"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 3. Deploy Backend API & WebSocket to Render
You can deploy using **Render Blueprint** (`render.yaml`) or create a **Web Service** manually:
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=<your MongoDB Atlas URI>`
  - `JWT_SECRET=<strong random secret>`
  - `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
  - `ALLOW_VERCEL_PREVIEWS=true` *(optional, lets Vercel preview URLs pass CORS)*
  - `AUTO_SEED_ON_EMPTY=true` *(auto-populates products, coupons, demo accounts, and theme if the Atlas database has 0 products & 0 users on first boot)*
  - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` *(optional Test Mode keys)*

> **Note on Uploaded Images on Render Free Tier:** All 20 seeded products use static assets served from `client/public/images/` on Vercel's CDN. Files uploaded via `/api/upload` to Render's local disk (`server/uploads/`) are ephemeral on the Free plan unless backed by a Render Persistent Disk or object storage (e.g. Cloudinary/S3); pasting external image URLs in Admin Products works without local disk storage.

### 4. Deploy Frontend to Vercel
- **Via Git Import:** Set **Root Directory** to `client` (Framework: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
- **Via CLI** (`vercel` from repo root or `vercel --cwd client`): Set `VITE_API_URL` **before** building production:
  ```env
  VITE_API_URL=https://<your-render-service>.onrender.com/api
  ```
- **After Vercel deploys:** Update `CLIENT_URL` in Render to match your exact live Vercel URL (`https://<your-project>.vercel.app`) so CORS allows production requests. WebSockets connect automatically over `wss://<your-render-service>.onrender.com/ws`.
