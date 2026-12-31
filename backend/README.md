# HAHU Rentals — Backend REST API

Modular Node.js + Express + MongoDB REST API powering the HAHU Rentals car rental platform.

## Architecture

```
backend/
├── src/
│   ├── config/          # database, environment, payment gateway config
│   ├── models/          # Mongoose schemas (User, Car, Booking, Payment, Review, Setting)
│   ├── controllers/     # Thin HTTP request/response handlers
│   ├── services/        # Business logic & modular payment gateways (Chapa)
│   │   └── gateways/    # Pluggable payment provider adapters
│   ├── routes/          # Express route definitions
│   ├── middlewares/     # JWT auth, RBAC, validation, rate limiting, uploads, errors
│   ├── validators/      # express-validator request validation rules
│   ├── utils/           # ApiError, ApiResponse, JWT helpers, date & sanitize helpers
│   ├── scripts/         # Database seed script
│   ├── uploads/         # Uploaded vehicle images (gitignored)
│   ├── app.js           # Express application setup
│   └── server.js        # Server entrypoint & graceful shutdown
├── tests/               # Automated API tests (node:test + supertest + mongodb-memory-server)
├── .env.example
└── package.json
```

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```

3. Configure required variables in `backend/.env`:
   | Variable | Description |
   | --- | --- |
   | `NODE_ENV` | `development`, `test`, or `production` |
   | `PORT` | API server port (default `5000`) |
   | `FRONTEND_URL` | Frontend origin (default `http://localhost:5173`) |
   | `BACKEND_URL` | Public backend URL used for uploaded image URLs and callbacks |
   | `CORS_ORIGINS` | Comma-separated allowed CORS origins |
   | `MONGODB_URI` | Local MongoDB or MongoDB Atlas connection string |
   | `JWT_SECRET` | Strong random secret used to sign JWT access tokens |
   | `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
   | `COOKIE_SECURE` | Set `true` in production over HTTPS |
   | `SEED_ADMIN_NAME` | Admin display name used by `npm run seed` |
   | `SEED_ADMIN_EMAIL` | Admin login email used by `npm run seed` |
   | `SEED_ADMIN_PASSWORD` | Strong admin password used by `npm run seed` |
   | `DEFAULT_CURRENCY` | Default currency (`ETB`) |
   | `ADDON_GPS_PRICE_PER_DAY` | Server-side daily GPS price |
   | `ADDON_INSURANCE_PRICE_PER_DAY` | Server-side daily insurance price |
   | `ADDON_CHILD_SEAT_PRICE_PER_DAY` | Server-side daily child seat price |
   | `PAYMENT_PROVIDER` | Active payment gateway (`chapa`) |
   | `CHAPA_SECRET_KEY` | Chapa secret key (`CHASECK_TEST-...` for sandbox) |
   | `CHAPA_PUBLIC_KEY` | Chapa public key (`CHAPUBK_TEST-...` for sandbox) |
   | `CHAPA_WEBHOOK_SECRET` | Secret hash configured in Chapa Dashboard → Settings → Webhooks |
   | `CHAPA_API_BASE_URL` | Official Chapa API URL (`https://api.chapa.co/v1`) |
   | `CHAPA_CALLBACK_URL` | Webhook URL (`https://your-domain/api/payments/webhook/chapa`) |
   | `CHAPA_RETURN_URL` | Frontend return URL (`http://localhost:5173/checkout/callback`) |

4. Seed initial admin user, settings, and sample fleet:
   ```bash
   npm run seed
   ```

5. Start the API server:
   ```bash
   npm run dev
   ```

## MongoDB Setup

- **Local MongoDB**: Install MongoDB Community Server and ensure `mongod` is running, then set `MONGODB_URI=mongodb://127.0.0.1:27017/hahu_rentals`.
- **MongoDB Atlas**: Create a free M0 cluster, allowlist your IP, create a database user, and set `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/hahu_rentals`.

## Chapa Payment Gateway Configuration (Sandbox & Live)

1. Sign up at [https://dashboard.chapa.co](https://dashboard.chapa.co).
2. Switch to **Test Mode** for sandbox testing.
3. Copy your `Test Secret Key` (`CHASECK_TEST-...`) into `CHAPA_SECRET_KEY`.
4. Go to **Settings → Webhooks**, add your webhook endpoint URL (`/api/payments/webhook/chapa`), set a secret hash, and place it in `CHAPA_WEBHOOK_SECRET`.
5. For local webhook testing, expose port `5000` with ngrok or Cloudflare Tunnel and set `CHAPA_CALLBACK_URL` to `<tunnel-url>/api/payments/webhook/chapa`.

**Security notes:**
- Payments are **never** marked paid from frontend redirects alone.
- Webhook payloads are verified using HMAC-SHA256 (`x-chapa-signature` / `chapa-signature`) with `crypto.timingSafeEqual`.
- Both webhook handling and `/api/payments/verify/:txRef` always confirm transaction status and amount directly with Chapa's `GET /v1/transaction/verify/:tx_ref` endpoint before updating the booking.
- When `CHAPA_SECRET_KEY` is missing, payment initiation honestly returns `503 PAYMENT_GATEWAY_NOT_CONFIGURED` instead of simulating fake success.

## API Endpoints

### Health
- `GET /api/health` — API health check

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new customer account (always assigned `user` role)
- `POST /api/auth/login` — User login
- `POST /api/auth/admin/login` — Administrator login
- `POST /api/auth/logout` — Logout and invalidate active token version
- `GET /api/auth/me` — Get current authenticated user
- `PATCH /api/auth/change-password` — Change password and revoke old tokens

### Users (`/api/users`)
- `GET /api/users/profile` — Get current user's profile
- `PATCH /api/users/profile` — Update current user's profile
- `GET /api/users/activity` — Get current user's bookings & payment summary
- `GET /api/users/favorites` — List saved favorite vehicles
- `POST /api/users/favorites/:carId` — Toggle favorite vehicle
- `GET /api/users` *(Admin)* — List & search users with pagination
- `GET /api/users/:id` *(Admin)* — Get user details & activity
- `PATCH /api/users/:id/role` *(Admin)* — Update user role
- `PATCH /api/users/:id/status` *(Admin)* — Activate/deactivate account

### Cars (`/api/cars`)
- `GET /api/cars` — List, search, filter, sort, and paginate vehicles (supports `pickupDate`/`returnDate` availability filter)
- `GET /api/cars/featured` — Get featured and popular vehicles
- `GET /api/cars/filters` — Get available brands, categories, and locations
- `GET /api/cars/:id` — Get vehicle details
- `POST /api/cars` *(Admin)* — Create vehicle (multipart image upload supported)
- `PUT / PATCH /api/cars/:id` *(Admin)* — Update vehicle
- `DELETE /api/cars/:id` *(Admin)* — Deactivate vehicle (or `?permanent=true` to hard delete)
- `POST /api/cars/:id/images` *(Admin)* — Upload additional vehicle images
- `DELETE /api/cars/:id/images` *(Admin)* — Remove vehicle image URL

### Bookings (`/api/bookings`)
- `GET /api/bookings/availability` — Check vehicle availability for a date range
- `POST /api/bookings` — Create booking (server calculates duration & total price and prevents overlaps)
- `GET /api/bookings/my` — Get authenticated user's bookings
- `GET /api/bookings/:id` — Get single booking (owner or admin)
- `PATCH /api/bookings/:id/cancel` — Cancel booking (enforces cancellation rules)
- `GET /api/bookings` *(Admin)* — List all bookings
- `PATCH /api/bookings/:id/status` *(Admin)* — Transition booking status (`Pending`, `Confirmed`, `Active`, `Completed`, `Cancelled`)

### Payments (`/api/payments`)
- `GET /api/payments/providers` — List configured payment providers
- `POST /api/payments/initiate` — Initiate Chapa payment for a booking
- `GET /api/payments/verify/:txRef` — Verify payment transaction on server with Chapa
- `POST /api/payments/webhook/chapa` — Signed Chapa webhook listener
- `GET /api/payments/my` — Get authenticated user's payment history
- `GET /api/payments` *(Admin)* — List all payment transactions

### Reviews (`/api/reviews`)
- `GET /api/reviews/recent` — Get recent published customer reviews
- `GET /api/reviews/car/:carId` — Get reviews for a specific vehicle
- `POST /api/reviews` — Submit or update review
- `DELETE /api/reviews/:id` — Delete own review (or admin)

### Admin & Public Stats (`/api/admin`)
- `GET /api/admin/public/stats` — Live fleet, customer, category, brand, and rating stats
- `GET /api/admin/public/settings` — Public pricing & policy metadata
- `GET /api/admin/dashboard` *(Admin)* — Dashboard KPIs, verified revenue, monthly trends, recent bookings & payments
- `GET /api/admin/settings` *(Admin)* — Get full platform settings
- `PATCH /api/admin/settings` *(Admin)* — Update platform settings

## Running Tests

```bash
npm test
```

Tests use Node's built-in test runner (`node:test`), `supertest`, and an isolated in-memory MongoDB instance (`mongodb-memory-server`).
