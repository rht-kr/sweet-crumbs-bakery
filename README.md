# Sweet Crumbs Bakery — Full-Stack Store

React + Vite frontend with an Express + MongoDB backend and Razorpay payments.

## 1. Frontend
```bash
npm install
cp .env.example .env
npm run dev
```

## 2. Backend
Open a second terminal:
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Fill `server/.env` with your MongoDB Atlas connection string, Razorpay test credentials, and a long random `JWT_SECRET` for customer accounts.

Phone OTP sign-in and verified registration use MSG91. Add `MSG91_AUTH_KEY` and `MSG91_OTP_TEMPLATE_ID` to `server/.env`, and configure an approved MSG91 OTP template containing the provider's `##OTP##` variable. Indian SMS delivery may also require an approved DLT template. Password-based email sign-in remains available. OTP codes expire after five minutes, and verification requests are rate-limited.

Frontend runs on `http://localhost:5173` and API on `http://localhost:5000`.

## 3. MongoDB Atlas
Create a MongoDB Atlas cluster and database user, then copy the Node.js connection string into `server/.env` as `MONGODB_URI`.

## 4. Razorpay
Create a Razorpay account and use Test Mode keys first. Put the Key ID and Key Secret in `server/.env`. Keep the secret only on the server.

Set a Razorpay webhook to:
`https://YOUR-API-DOMAIN/api/webhooks/razorpay`

Use the same webhook secret in `RAZORPAY_WEBHOOK_SECRET` and subscribe to payment/order events used by the backend.

## 5. Production
Deploy the frontend and backend separately. Set:
- frontend `VITE_API_URL=https://YOUR-API-DOMAIN/api`
- backend `FRONTEND_URL=https://YOUR-FRONTEND-DOMAIN`
- backend MongoDB, Razorpay, and JWT secrets in the host's environment variables

Never commit `.env` files, MSG91 credentials, or Razorpay secrets.
# sweet-crumbs-bakery
