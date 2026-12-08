# SwiftParcel — Courier Booking & Tracking System

**Course:** Advanced Web Development Frameworks (AWDF – ITUE301) — Set A  
**Student Roll No:** `24CE129` | **Batch:** `B2`  
**Repository:** https://github.com/Diksh002/itue301-exam-24CE129-B2  
**Stack:** React (Vite) + Node.js / Express.js + MongoDB (Mongoose) + JWT + `node-cache` + Node.js `EventEmitter`

---

## 1. Project Introduction

**SwiftParcel** is a full-stack commercial courier booking, hub management, and parcel tracking platform built with a decoupled React Single Page Application (SPA) frontend and a RESTful Express/MongoDB backend. Customers can register, log in securely using JWT authentication, book Standard or Express courier shipments with instant tariff estimation, track all booked parcels with status filters, and cancel booked orders. Authorized courier agents access a lazily loaded **Agent Operations Console** to progress shipments step-by-step through verified logistics stages and toggle regional hub operational availability with live cache invalidation.

---

## 2. Key Features

- **Role-Based Authentication & Security:** `bcrypt` salted password hashing, 1-hour JWT tokens carrying `{ id, role }`, strict customer-only self-registration (ignoring client-supplied roles), and automatic logout on HTTP `401`.
- **Live Tariff Estimator & Server-Verified Billing:** Real-time charge estimation computed directly during React render (`₹50 + ₹20 × weightKg`, × `1.5` for Express, rounded to the nearest rupee) while the backend always recalculates and enforces the final charge.
- **Parcel Lifecycle Management:** Unique tracking ID generation (`SP<timestamp><4-digit-random>`), customer parcel dashboard with status filter pills, in-place optimistic state updates on cancellation, and strict single-step forward-only status progression (`booked → in-transit → out-for-delivery → delivered`) for agents.
- **In-Memory Caching with `node-cache`:** `GET /api/v1/hubs` cached for 60 seconds under `hubs:all` with `X-Cache: MISS / HIT` response headers and immediate invalidation on `PATCH /api/v1/hubs/:id`.
- **Non-Blocking Asynchronous Notifications (`EventEmitter`):** Booking a parcel emits a `parcel-booked` event processed asynchronously with a simulated 2-second SMS gateway delay so `POST /api/v1/parcels` returns HTTP `201` immediately without blocking.
- **Code Splitting (`React.lazy` & `Suspense`):** `AgentPanel` is split into a standalone JavaScript chunk downloaded only when an authenticated agent navigates to `/agent`.
- **Responsive Commercial SaaS UI:** Mobile-first responsive navigation drawer, adaptive card/table layouts, toast notifications, and zero horizontal scrolling across desktop, laptop, tablet, and mobile viewports.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, JavaScript (ES Modules), HTML5, CSS3, React Router DOM v7, React Hooks (`useState`, `useEffect`, `useContext`), `React.lazy` & `Suspense`, Axios, Lucide React |
| **Backend** | Node.js, Express.js v5, REST API, `jsonwebtoken` (JWT), `bcrypt`, Custom Middleware (`requestLogger`, `authGuard`, `authorize`, `validateParcel`, global error handler), Node.js `EventEmitter` |
| **Database** | MongoDB, Mongoose ODM (3 collections: `Customer`, `Hub`, `Parcel`) |
| **Optimization & Config** | `node-cache`, `dotenv`, `cors` |

---

## 4. Folder Structure

```text
c:\AWDF/
├── backend/
│   ├── config/
│   │   ├── cache.js                 # node-cache instance (TTL: 60s, key: hubs:all)
│   │   └── db.js                    # MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js        # Register & Login logic (bcrypt + JWT)
│   │   ├── hubController.js         # Cached GET hubs & PATCH hub status + invalidation
│   │   └── parcelController.js      # Booking, My Parcels, Cancel, Agent status progression
│   ├── events/
│   │   └── parcelEvents.js          # Singleton custom EventEmitter class
│   ├── listeners/
│   │   └── notificationListener.js  # Async 2s simulated SMS listener for parcel-booked
│   ├── middleware/
│   │   ├── authGuard.js             # Bearer JWT verification (401 on invalid/expired)
│   │   ├── authorize.js             # Role-based access control (403 on unauthorized role)
│   │   ├── errorHandler.js          # 404 handler + global Validation/Duplicate/CastError handler
│   │   ├── requestLogger.js         # [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] via res.on('finish')
│   │   └── validateParcel.js        # Pre-DB validation for destinationCity, weightKg, serviceType
│   ├── models/
│   │   ├── Customer.js              # Customer schema (password select: false, timestamps)
│   │   ├── Hub.js                   # Hub schema (6-digit pincode regex, isOperational)
│   │   └── Parcel.js                # Parcel schema + compound index { customerId: 1, createdAt: -1 }
│   ├── routes/
│   │   ├── authRoutes.js            # /api/v1/auth
│   │   ├── hubRoutes.js             # /api/v1/hubs
│   │   └── parcelRoutes.js          # /api/v1/parcels
│   ├── seed.js                      # Seeds 4 hubs (1 non-operational) + demo customer & agent
│   ├── server.js                    # Express pipeline & startup bootstrap
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx           # Responsive React Router navigation bar
│   │   │   ├── ParcelCard.jsx       # Presentational parcel card with STATUS_COLORS map
│   │   │   └── ProtectedRoute.jsx   # Auth & role route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # { customer, token, role }, login(), logout()
│   │   │   └── ToastContext.jsx     # Global success/error/info toast notifications
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx       # Lazy-loaded Agent Console (parcels + hub toggles)
│   │   │   ├── BookParcelPage.jsx   # Booking form + render-time charge estimate
│   │   │   ├── LoginPage.jsx        # Modern Sign In / Create Account interface
│   │   │   └── MyParcelsPage.jsx    # Customer parcels, status filters, in-place cancel
│   │   ├── services/
│   │   │   └── api.js               # Axios instance, Bearer interceptor, 401 auto-logout
│   │   ├── App.jsx                  # Routes + React.lazy/Suspense for AgentPanel
│   │   ├── index.css                # Commercial responsive SaaS stylesheet
│   │   └── main.jsx
│   ├── index.html
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 5. Frontend Installation & Run Instructions

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

- Development server runs at `http://localhost:5173`.
- To create a production bundle and verify the separate `AgentPanel` chunk:

```bash
npm run build
```

---

## 6. Backend Installation & Run Instructions

```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your MONGO_URI and JWT_SECRET
npm run seed
npm start
```

- API server runs at `http://localhost:5000`.
- For automatic reload during development: `npm run dev`.

---

## 7. MongoDB Setup Instructions

### Option A: Local MongoDB Community Server
1. Ensure the `MongoDB` Windows service is running (`Get-Service MongoDB` should show `Running`).
2. Set `MONGO_URI=mongodb://localhost:27017/AWDF` in `backend/.env`.
3. Run `npm run seed` inside `backend/` to seed the 4 regional hubs (including `Ahmedabad West Relay Hub` with `isOperational: false`) plus demo customer and agent accounts.

### Option B: MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Whitelist your IP address and create a database user.
3. Paste your connection string into `backend/.env` as `MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/swiftparcel`.
4. Run `npm run seed` inside `backend/`.

---

## 8. Environment Variable Configuration

### Backend (`backend/.env.example`)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/AWDF
JWT_SECRET=your_super_secret_jwt_key_here
```

### Frontend (`frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

> **Security Note:** Real `.env` files are excluded via `.gitignore` and must never be committed to version control.

---

## 9. API Endpoint Documentation

**Base URL:** `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description | Status Codes |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new customer (role forced to `customer`, password hashed via `bcrypt`) | `201`, `400`, `409` |
| `POST` | `/auth/login` | Public | Authenticate customer/agent and issue 1-hour JWT (`{ id, role }`) | `200`, `400`, `401` |
| `GET` | `/hubs` | Public | List all hubs; cached in `node-cache` for 60s (`X-Cache: MISS / HIT`) | `200` |
| `PATCH` | `/hubs/:id` | Agent / Admin | Toggle/update `isOperational` and invalidate `hubs:all` cache | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/parcels` | Authenticated | Validate payload, verify operational hub, compute charge on server, save parcel, emit `parcel-booked` | `201`, `400`, `401`, `404` |
| `GET` | `/parcels/my` | Authenticated | List logged-in customer's parcels sorted newest first, populated with `originHubId (name, city)` | `200`, `401` |
| `PATCH` | `/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel owned by `req.user.id` | `200`, `400`, `401`, `403`, `404` |
| `PATCH` | `/parcels/:id/status` | Agent / Admin | Advance parcel forward one step (`booked → in-transit → out-for-delivery → delivered`) | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/parcels` | Agent / Admin | List all network parcels for the Agent Operations Console | `200`, `401`, `403` |

### Middleware Execution Order (`backend/server.js`)
```text
requestLogger → cors → express.json() → API routers → 404 notFoundHandler → globalErrorHandler
```

---

## 10. Agent Account Setup Instructions

Because `POST /api/v1/auth/register` intentionally ignores client-supplied roles and always creates `customer` accounts, agent accounts are provisioned through either method below:

### Method 1: Run the Seed Script (Recommended)
```bash
cd backend
npm run seed
```
This creates two demo accounts in MongoDB:
- **Customer:** `customer@swiftparcel.com` / `Customer@123`
- **Agent:** `agent@swiftparcel.com` / `Agent@123`

### Method 2: Promote an Existing Customer via `mongosh`
1. Register a user normally through `/api/v1/auth/register` or the Sign Up tab.
2. Promote the user in MongoDB:
```javascript
use AWDF
db.customers.updateOne(
  { email: "your.agent@example.com" },
  { $set: { role: "agent" } }
)
```
3. Log out and log back in so a fresh JWT containing `role: "agent"` is issued.

---

## 11. Richardson Maturity Model Assessment

**Level Achieved:** **Level 2 (Resources + HTTP Verbs & Status Codes)**

**Justification:**  
SwiftParcel models domain entities as distinct noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses semantically appropriate HTTP verbs (`GET`, `POST`, `PATCH`) together with standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia `_links` controls for dynamic state transitions.

---

## 12. Lazy Loading Bundle-Size Comparison Table

Measured using `npm run build` (`vite v8.4.1`) in `frontend/`:

| Build Configuration | Main Entry JS Chunk | Main Entry (Gzip) | Lazy `AgentPanel` Chunk | Lazy Chunk (Gzip) | CSS Bundle |
| --- | --- | --- | --- | --- | --- |
| **Without `React.lazy` (Eager Import)** *(Measured)* | `dist/assets/index-5jzZyXkE.js` — **375.50 kB** | **118.19 kB** | `0 kB (merged into main bundle)` | `0 kB` | **26.62 kB** (5.67 kB gzip) |
| **With `React.lazy` & `Suspense`** *(Measured)* | `dist/assets/index-D105Py7w.js` — **365.39 kB** | **116.93 kB** | `dist/assets/AgentPanel-Bmss6A7i.js` — **12.21 kB** | **3.42 kB** | **26.62 kB** (5.67 kB gzip) |

> **Why this matters:** Splitting `AgentPanel` reduces the initial entry bundle by **10.11 kB** (**1.26 kB gzipped**). Regular customers never download the `12.21 kB` `AgentPanel` chunk on initial load; Vite fetches it on demand only when an authenticated `agent` navigates to `/agent`.

---

## 13. Cache MISS / HIT Response-Time Measurement Table

Measured directly from the Express `requestLogger` (`process.hrtime.bigint()`) on `GET /api/v1/hubs` against local MongoDB (`127.0.0.1:27017`):

| Request # | Scenario | `X-Cache` Header | Server Response Time (ms) |
| --- | --- | --- | --- |
| 1 | Cold start (initial MongoDB query) | `MISS` | `4.0 ms` |
| 2 | Subsequent read within 60s TTL | `HIT` | `0.8 ms` |
| 3 | Subsequent read within 60s TTL | `HIT` | `0.5 ms` |
| 4 | Subsequent read within 60s TTL | `HIT` | `0.5 ms` |
| 5 | Subsequent read within 60s TTL | `HIT` | `0.5 ms` |
| 6 | Read immediately after `PATCH /api/v1/hubs/:id` invalidation | `MISS` | `2.4 ms` |
| 7 | Subsequent read after re-population | `HIT` | `0.7 ms` |
| 8 | Read after second `PATCH /api/v1/hubs/:id` invalidation | `MISS` | `2.3 ms` |

---

## 14. Average Response-Time Calculations

Using the measured server timings from Section 13:

- **Average Cache `MISS` Time:**
  $$\text{Avg}_{\text{MISS}} = \frac{4.0 + 2.4 + 2.3}{3} = \frac{8.7}{3} = \mathbf{2.90\text{ ms}}$$

- **Average Cache `HIT` Time:**
  $$\text{Avg}_{\text{HIT}} = \frac{0.8 + 0.5 + 0.5 + 0.5 + 0.7}{5} = \frac{3.0}{5} = \mathbf{0.60\text{ ms}}$$

- **Latency Reduction:**
  $$\text{Improvement} = \frac{2.90 - 0.60}{2.90} \times 100\% \approx \mathbf{79.3\%\text{ faster}}$$

*(On a remote MongoDB Atlas cluster where database round-trips typically take 30–120 ms, the speedup from an in-memory cache HIT is even more dramatic — often >95%.)*

---

## 15. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running **three independent Node.js backend instances** behind an HTTP load balancer exposes two critical limitations of single-process memory primitives:

### 1. What Happens to `node-cache`?
- **Cache Incoherence / Stale Reads:** `node-cache` stores data strictly inside each Node.js process's RAM. If an agent sends `PATCH /api/v1/hubs/:id` to **Instance A**, only Instance A executes `hubCache.del('hubs:all')`. **Instances B and C** continue serving stale hub availability data for up to 60 seconds (until TTL expiry). A customer routed to Instance B might attempt to book from a hub that was just deactivated.
- **Duplicate Cache Warmup & Memory Overhead:** Each instance maintains its own duplicate copy of `hubs:all`, tripling cache misses on cold starts and wasting heap memory.

**Distributed Replacement:**  
Replace `node-cache` with a centralized **Redis** (or **Memcached**) cluster. All three instances read and write `hubs:all` in Redis, so `DEL hubs:all` from Instance A immediately invalidates the key for Instances B and C. For ultra-low-latency L1 caching, Redis Pub/Sub can broadcast invalidation events to all instances.

### 2. What Happens to In-Process `EventEmitter`?
- **Zero Durability / Lost Notifications on Crash:** Node.js `EventEmitter` callbacks run asynchronously inside the same process's event loop memory. If Instance A emits `parcel-booked`, returns HTTP `201`, and then crashes, restarts, or scales down during the 2-second SMS dispatch window, the pending notification is permanently lost with no retry mechanism.
- **No Horizontal Work Distribution or Backpressure:** Listener work is tied strictly to the instance that received the HTTP request, so heavy background processing competes with live HTTP traffic on that single CPU core instead of being balanced across dedicated workers.
- **No Cross-Service Fan-Out:** Separate microservices (e.g., billing, analytics, SMS/email gateways) running in other processes cannot subscribe to an in-process `EventEmitter`.

**Distributed Replacement:**  
Replace in-process `EventEmitter` with a durable **message broker / job queue** such as **BullMQ (backed by Redis)**, **RabbitMQ**, or **Apache Kafka** (or AWS SQS/SNS). The API publishes a persistent `parcel-booked` job to the queue and returns HTTP `201`; independent worker processes consume the job with automatic retries, dead-letter queues (DLQ), horizontal scaling, and crash resilience.
