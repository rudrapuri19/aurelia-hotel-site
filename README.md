# The Aurelia Grandeur — Hotel Management & Reservation Platform

A full-stack luxury hotel management and reservation web application built with **React + Vite** (Frontend) and **Node.js + Express + MongoDB / Mongoose** (Backend), featuring role-based access control, real-time room availability & overlap prevention, GST & coupon pricing, Razorpay Sandbox payment flow, Customer Dashboard, and a full Admin Management Console.

## Project Structure

```text
aurelia-hotel/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Navbar, Footer, AvailabilityCalendar, ReceiptModal
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── pages/          # Home, About, Rooms, RoomDetail, Booking, Facilities,
│   │   │                   # Dining, Gallery, Contact, Policies, Auth,
│   │   │                   # CustomerDashboard, AdminDashboard
│   │   └── utils/          # API fetch helper & INR/date formatters
│   └── vite.config.js      # Proxies /api and /uploads to backend :5000
└── server/                 # Node.js + Express + Mongoose backend
    ├── config/db.js        # MongoDB connection with automatic in-memory fallback
    ├── middleware/auth.js  # JWT verification & admin role guard
    ├── models/             # 12 Mongoose schemas (User, Room, Booking, Payment, etc.)
    ├── routes/             # Modular REST API routes
    ├── utils/              # Pricing/overlap engine & Nodemailer helper
    ├── seed.js             # Idempotent realistic hotel data seeder
    └── index.js            # Express app entrypoint
```

## Setup & Installation

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` as needed:
- `MONGODB_URI`: Your local MongoDB or MongoDB Atlas connection string.
- `USE_MEMORY_DB=true`: Leave `true` for zero-config local testing using `mongodb-memory-server`, or set to `false` when using an external MongoDB instance.
- `JWT_SECRET`: Replace with a strong secret string in production.
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Optional. When omitted, payments run in a clearly labelled **Razorpay Sandbox Test Mode** (no real charges).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: Optional. When omitted, booking confirmation emails are logged cleanly to the server console.

Start the backend server (auto-seeds on first boot):
```bash
npm start
```
The API runs on `http://localhost:5000`.

### 2. Frontend Setup
In a second terminal:
```bash
cd client
npm install
npm run dev
```
The React app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### 3. Production Frontend Build
```bash
cd client
npm run build
```

## Demo Credentials & Promo Codes

- **Admin Account:** `admin@aureliagrandeur.com` / `Admin@123`
- **Customer Account:** `aarav.mehta@example.com` / `Guest@123`
- **Active Promo Codes:** `AURELIA15` (15% off), `WEEKEND20` (20% off on 2+ nights), `STAYLONG10` (10% off on 3+ nights)
