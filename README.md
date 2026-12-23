# EyeROV Equipment Tracker

A full-stack web application built to track marine robotics equipment inventory and operational status in real time. Designed as a take-home internship assignment, it provides a clean dashboard for teams to manage underwater ROVs, sensors, and support gear with instant multi-tab synchronization.

---

## Live Demo

- **Live Frontend (Vercel):** https://eyerov-equipment-tracker-eta.vercel.app/
- **Backend API (Render):** https://eyerov-equipment-tracker-api.onrender.com
- **Backend Health Check:** https://eyerov-equipment-tracker-api.onrender.com/api/health
- **GitHub Repository:** https://github.com/Somya007tiwari/Equipment-Tracker

> Note: The backend is hosted on Render's free tier, so the first request after inactivity may take ~30–50 seconds while the server wakes up.

---

## Project Overview

Marine robotics operations require accurate visibility into which ROVs, sonars, tethers, and accessories are **Available**, **In Use**, or **Under Maintenance**. The **EyeROV Equipment Tracker** centralizes inventory records in PostgreSQL (hosted on Neon), secures access with JWT authentication, and broadcasts every inventory or status change to all connected browser sessions in real time via Socket.IO.

---

## Main Features

- **User Registration and Login:** Secure account creation and sign-in with `bcryptjs` password hashing.
- **JWT-based Authentication:** Protects API routes and Socket.IO connections, with automatic session verification (`/api/auth/me`) on startup.
- **Equipment Management (CRUD):** Add, view, edit, and delete equipment records persisted in PostgreSQL.
- **Equipment Status Tracking:** Quick status updates across `Available`, `In Use`, and `Under Maintenance`, paired with live summary statistics, name search, and status filtering.
- **Real-Time Updates using Socket.IO:** Creating, editing, changing status, or deleting equipment updates all open browser tabs automatically without refreshing.
- **PostgreSQL Database Integration:** Automatic table verification on startup (`users` and `equipment`) with parameterized SQL queries and SSL support for Neon.

---

## Tech Stack

- **Frontend:** React.js, Vite, React Router, `socket.io-client`, Plain CSS
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** PostgreSQL, Neon Database (`pg`)
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`

---

## Local Setup & Installation

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm**
- **PostgreSQL** (local instance or a cloud PostgreSQL database such as **Neon**)

### 1. Clone the Repository

```powershell
git clone https://github.com/Somya007tiwari/Equipment-Tracker.git
cd Equipment-Tracker
```

### 2. Backend Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Update `backend/.env` with your PostgreSQL/Neon credentials and a strong random `JWT_SECRET`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=your_database_host
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 3. Frontend Setup

```powershell
cd ../frontend
npm install
Copy-Item .env.example .env
```

Update `frontend/.env` (defaults to `http://localhost:5000` locally):

```env
VITE_API_URL=http://localhost:5000
```

> Never commit actual `.env` files, database credentials, or JWT secrets.

---

## Running Locally

Open **two** terminals:

**Terminal 1 — Start the Backend (`http://localhost:5000`):**

```powershell
cd backend
npm run dev
```

**Terminal 2 — Start the Frontend (`http://localhost:5173`):**

```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173** in two browser tabs to test real-time synchronization.

### Optional Socket.IO Verification Script

While the backend is running locally:

```powershell
cd backend
node test-socket.js
```

---

## API Endpoints

| Method | Endpoint                    | Auth | Description                 |
| ------ | --------------------------- | ---- | --------------------------- |
| GET    | `/api/health`               | No   | Server and database health  |
| POST   | `/api/auth/register`        | No   | Register a new user         |
| POST   | `/api/auth/login`           | No   | Log in and receive a JWT    |
| GET    | `/api/auth/me`              | JWT  | Get authenticated user info |
| POST   | `/api/equipment`            | JWT  | Add new equipment           |
| GET    | `/api/equipment`            | JWT  | Get all equipment           |
| GET    | `/api/equipment/:id`        | JWT  | Get equipment by ID         |
| PUT    | `/api/equipment/:id`        | JWT  | Update equipment details    |
| PATCH  | `/api/equipment/:id/status` | JWT  | Update equipment status     |
| DELETE | `/api/equipment/:id`        | JWT  | Delete equipment            |

---

## Socket.IO Real-Time Events

Socket connections require a valid JWT in `socket.handshake.auth.token` and emit events only after PostgreSQL operations succeed:

- `equipment:created`
- `equipment:updated`
- `equipment:statusUpdated`
- `equipment:deleted`

---

## Database & Security

- Tables (`users` and `equipment`) are created automatically if missing via `backend/src/config/initDb.js`.
- SSL (`rejectUnauthorized: false`) is enabled in `backend/src/config/db.js` for cloud PostgreSQL hosts like Neon.
- Passwords are hashed with `bcryptjs` (never stored or returned in plain text), SQL queries are parameterized, and `.env` files are excluded via `.gitignore`.

---

## Author

**Somya Tiwari**  
GitHub: https://github.com/Somya007tiwari

---

Built with React.js, Vite, Node.js, Express.js, PostgreSQL (Neon), JWT, and Socket.IO.
