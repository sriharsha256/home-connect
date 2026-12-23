# 🏠 Home Connect

**A full-stack real-estate platform where users can browse, search, list, favorite and enquire about homes for rent and sale.**

Built with the MERN stack (MongoDB, Express, React, Node.js) by [Sri Harsha](https://github.com/sriharsha256).

---

## ✨ Features

- **Authentication** — Register and login with email + password. Passwords are hashed with bcrypt; sessions use JSON Web Tokens (JWT) sent in the `Authorization` header.
- **Browse listings** — Home page with a hero section and a responsive grid of property cards (photo, price, location, beds/baths/area).
- **Search, filters & sorting** — Search by keyword, filter by city, rent/sale, min/max price and minimum bedrooms; sort by newest, oldest or price. Filtering happens on the server with MongoDB queries.
- **Listing details** — Image slider with thumbnails, full description, key facts and owner information.
- **Create / edit / delete listings** — Logged-in users can publish their own homes (with image URLs), edit them, or delete them. Only the owner can modify a listing — this is enforced on the server, not just hidden in the UI.
- **Favorites** — Tap the heart on any home to save it; view and manage saved homes on the Favorites page.
- **Contact / inquiries** — Send an inquiry (name, email, phone, message) to a listing's owner. Owners see all inquiries received for their listings, and senders can review what they sent.
- **Polished UX** — Loading spinners, empty states, error states with retry, protected routes, and a fully responsive layout in plain CSS (no CSS framework).

> **Note on images:** Listing photos are added as image URLs (e.g. Unsplash links), which keeps the app simple and free to run. Direct file uploads via an object-storage service such as **Supabase Storage** are a planned optional upgrade — see [Future improvements](#-future-improvements). They are **not** part of the current code.

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast dev server, component-based UI |
| Routing | React Router DOM 6 | Client-side pages (Home, Detail, Login, …) |
| Styling | Plain CSS | No framework — full control, easy to explain |
| Backend | Node.js + Express 4 | Simple REST API |
| Database | MongoDB + Mongoose 8 | Flexible documents for listings/users |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` | Stateless sessions, hashed passwords |
| Config | `dotenv`, `cors` | Environment variables, cross-origin access |

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Client["React Client (Vite) — localhost:5173"]
        UI["Pages & Components<br/>Home · Detail · Auth · My Listings<br/>Favorites · Inquiries"]
        CTX["AuthContext<br/>stores JWT in localStorage"]
        UI --> CTX
    end

    subgraph Server["Express API — localhost:5000"]
        MW["protect middleware<br/>verifies JWT"]
        R["Routes<br/>/api/auth · /api/listings<br/>/api/favorites · /api/inquiries"]
        MW --> R
    end

    DB[("MongoDB<br/>users · listings · inquiries")]

    UI -- "fetch() with<br/>Authorization: Bearer token" --> MW
    R -- "Mongoose queries" --> DB
    DB -- "JSON response" --> UI
```

**Request flow example:** The user types "Pune" in the city filter → React builds a query string → `GET /api/listings?city=Pune` → Express builds a MongoDB filter → Mongoose returns matching listings → React re-renders the grid.

---

## 📁 Folder Structure

```
home-connect/
├── client/                  # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx         # App entry point
│       ├── App.jsx          # Routes
│       ├── index.css        # All styles (plain CSS)
│       ├── context/         # AuthContext (logged-in user + token)
│       ├── services/        # api.js — fetch wrapper + price formatter
│       ├── components/      # Navbar, ListingCard, SearchFilters, States, ProtectedRoute
│       └── pages/           # Home, ListingDetail, ListingForm, Login, Register,
│                            # MyListings, Favorites, Inquiries
├── server/                  # Express backend
│   ├── server.js            # App setup, routes, DB connection
│   ├── seed.js              # Demo user + 6 sample listings
│   ├── config/db.js         # MongoDB connection
│   ├── models/              # User, Listing, Inquiry (Mongoose schemas)
│   ├── middleware/auth.js   # JWT "protect" middleware
│   └── routes/              # auth.js, listings.js, favorites.js, inquiries.js
├── docs/
│   └── INTERVIEW_GUIDE.md   # How the app works + interview Q&A
├── package.json             # Root scripts (run client + server together)
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (developed on Node 24)
- MongoDB — either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster **or** a local MongoDB install

### 1. Clone and install

```bash
git clone https://github.com/sriharsha256/home-connect.git
cd home-connect

npm install            # root (concurrently, to run both apps)
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/home-connect
# Atlas example: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/home-connect
JWT_SECRET=change-this-to-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

The client needs no `.env` for local development (it defaults to `http://localhost:5000/api`). To point it elsewhere, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

### 3. Seed demo data (optional but recommended)

```bash
npm run seed
```

This clears the database and inserts a demo user plus 6 sample listings across Indian cities.

**Demo account:** `demo@example.com` / `demo1234`

### 4. Run the app

```bash
npm run dev        # runs API (port 5000) + client (port 5173) together
```

Or run them separately:

```bash
npm run server     # Express API with nodemon
npm run client     # Vite dev server
```

Then open **http://localhost:5173**.

### Production build (client)

```bash
npm run build      # outputs client/dist
```

---

## 🔌 API Reference

Base URL: `http://localhost:5000/api` · Protected routes need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create account `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | — | Login `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | ✅ | Current logged-in user |

### Listings

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/listings` | — | All listings. Query: `search`, `city`, `type` (`rent`/`sale`), `minPrice`, `maxPrice`, `bedrooms` (minimum), `sort` (`newest`/`oldest`/`price_asc`/`price_desc`) |
| GET | `/listings/my` | ✅ | Listings created by the logged-in user |
| GET | `/listings/:id` | — | One listing with owner name/email |
| POST | `/listings` | ✅ | Create a listing |
| PUT | `/listings/:id` | ✅ owner | Update own listing (403 if not the owner) |
| DELETE | `/listings/:id` | ✅ owner | Delete own listing (403 if not the owner) |

**Listing fields:** `title`, `description`, `address`, `city`, `price`, `type` (`rent`/`sale`), `bedrooms`, `bathrooms`, `area` (sq.ft.), `imageUrls` (array of URLs), `owner` (user reference), plus `createdAt`/`updatedAt` timestamps.

### Favorites

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/favorites` | ✅ | My favorite listings |
| POST | `/favorites/:listingId` | ✅ | Toggle a listing as favorite → `{ isFavorite, favorites }` |

### Inquiries

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/inquiries/:listingId` | ✅ | Send inquiry to the listing owner `{ name, email, phone?, message }` |
| GET | `/inquiries/received` | ✅ | Inquiries received for my listings |
| GET | `/inquiries/sent` | ✅ | Inquiries I have sent |

### Misc

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | Health check → `{ status: "ok" }` |

---

## 📸 Screenshots

<!-- Add screenshots here, e.g.:
![Home page](docs/screenshots/home.png)
![Listing detail](docs/screenshots/detail.png)
-->

_Screenshots coming soon — run the app locally with the seed data to see it in action._

---

## 💡 What I Learned

- **End-to-end MERN flow** — how a React page, an Express route, a Mongoose model and MongoDB fit together in one request lifecycle.
- **Authentication properly** — hashing passwords with bcrypt (never storing plain text), issuing JWTs on login, and verifying them in middleware to protect routes.
- **Authorization vs authentication** — being logged in is not enough; the server also checks that you own a listing before letting you edit or delete it.
- **Server-side search & filtering** — building a dynamic MongoDB query object from URL query parameters instead of filtering in the browser.
- **State management without a library** — using React Context for the logged-in user and favorites, plus `localStorage` so sessions survive a refresh.
- **UX details that matter** — loading, empty and error states on every page, debounced search input, and protected routes that redirect to login.
- **Keeping secrets out of Git** — `.env` files, `.env.example` templates and a proper `.gitignore`.

---

## 🔮 Future Improvements

- Direct image uploads with Supabase Storage (or Cloudinary) instead of pasting image URLs.
- Pagination and map view (Leaflet / Google Maps) for search results.
- Email notifications when an inquiry is received.
- Refresh tokens and password-reset flow.
- Deployment: client on Vercel/Netlify, API on Render/Railway, database on MongoDB Atlas.

---

## 📄 License

This project was built for learning and portfolio purposes. Feel free to explore the code.
