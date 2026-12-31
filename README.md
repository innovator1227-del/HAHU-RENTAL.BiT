# HAHU Rentals — Full-Stack Car Rental Platform

A full-stack car rental platform with a React + Vite + Tailwind CSS frontend and a modular Node.js + Express + MongoDB REST API backend featuring JWT authentication, role-based access control, dynamic fleet management, overlap-safe booking reservations, and Chapa payment gateway integration.

## Project Structure

- `src/` — Existing React 19 + Vite + Tailwind CSS v4 frontend upgraded and connected to the REST API
  - `src/services/` — Centralized Axios API client and modular service files
  - `src/context/` — API-backed `AuthContext` and `CarsContext`
  - `src/pages/` — Public, User, and Admin dashboard pages
  - `src/routes/` — `GuestRoute`, `UserRoute`, and `AdminRoute` guards
- `backend/` — Modular Express + Mongoose backend API (see [backend/README.md](backend/README.md))

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in MONGODB_URI, JWT_SECRET, and Chapa keys
npm run seed           # Creates initial admin account, settings, and sample fleet
npm run dev            # Runs on http://localhost:5000
```

### 2. Frontend
```bash
# In the project root
npm install
cp .env.example .env   # Default: VITE_API_BASE_URL=http://localhost:5000/api
npm run dev            # Runs on http://localhost:5173
```

### 3. Tests & Build
```bash
# Run backend automated API tests
npm --prefix backend test

# Build frontend for production
npm run build
```

For full API endpoint documentation, MongoDB setup, and Chapa webhook/sandbox configuration, see [backend/README.md](backend/README.md).
