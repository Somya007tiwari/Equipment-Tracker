# EyeROV Equipment Tracker

A full-stack web application for tracking marine robotics equipment inventory and live operational statuses in real time. Built as a take-home assignment for a Full Stack Developer Internship.

---

## Main Features

- **User Authentication:** Registration, login, and session verification (`/api/auth/me`) using `bcryptjs` password hashing and JWT tokens.
- **Protected Dashboard:** Authenticated access with summary statistics (`Total`, `Available`, `In Use`, `Under Maintenance`).
- **Equipment Management (CRUD):** Add, view, edit, delete, and update equipment status stored in PostgreSQL.
- **Search & Status Filtering:** Search equipment by name, filter by status, or clear active filters.
- **Real-Time Sync (Socket.IO):** Changes (create, edit, status change, delete) broadcast instantly to all connected browser tabs without refreshing.
- **Responsive UI:** Clean navy-and-white plain CSS layout supporting desktop, tablet, and mobile screens.

---

## Technology Stack

- **Backend:** Node.js, Express.js, PostgreSQL (`pg`), Socket.IO, JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Frontend:** React.js, Vite, React Router, `socket.io-client`, Plain CSS

---

## Project Folder Structure

```text
Eye-ROV-Equipment Tracker new/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── test-socket.js
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── initDb.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── equipmentController.js
│       ├── middleware/
│       │   └── authMiddleware.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── equipmentRoutes.js
│       └── socket/
│           └── socket.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── EquipmentForm.jsx
        │   ├── EquipmentTable.jsx
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   └── StatCard.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Login.jsx
        │   └── Register.jsx
        └── services/
            ├── api.js
            └── socket.js
```

---

## Prerequisites

- **Node.js** (v18+ recommended; tested on v24.17.0)
- **npm**
- **PostgreSQL** (local PostgreSQL or cloud PostgreSQL such as Neon)

---

## Installation & Setup

### 1. Backend Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and fill in your PostgreSQL credentials and a strong random `JWT_SECRET`.

### 2. Frontend Setup

```powershell
cd ..\frontend
npm install
Copy-Item .env.example .env
```

*(Optional: `frontend/.env` defaults to `http://localhost:5000` if omitted during local development.)*

---

## Environment Variables

### Backend (`backend/.env.example`)

```env
PORT=5000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=eyerov_equipment_db
DB_USER=postgres
DB_PASSWORD=your_database_password

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

- `CLIENT_URL`: Comma-separated allowed frontend origin(s) for Express CORS and Socket.IO (for example, your deployed frontend URL in production).

### Frontend (`frontend/.env.example`)

```env
VITE_API_URL=http://localhost:5000
```

- `VITE_API_URL`: Base URL of the backend API and Socket.IO server.

---

## Running the Project Locally

Open **two** terminals:

**Terminal 1 — Backend (`http://localhost:5000`):**
```powershell
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```

Then open **http://localhost:5173** in two browser tabs to test real-time synchronization.

To run the automated Socket.IO verification script while the backend is running:
```powershell
cd backend
node test-socket.js
```

---

## Authentication Flow

1. **Register (`POST /api/auth/register`):** Validates name, email, and password (`>= 6` chars), hashes the password with `bcryptjs` (10 salt rounds), stores only `password_hash`, and returns a signed JWT.
2. **Login (`POST /api/auth/login`):** Verifies the password against `password_hash` and returns a signed JWT.
3. **Protected Requests:** Clients send `Authorization: Bearer <token>`. `authMiddleware.js` verifies the JWT using `JWT_SECRET` and attaches `req.user`.
4. **Session Check (`GET /api/auth/me`):** The React app verifies any saved token on startup; invalid or expired tokens are cleared and redirected to `/login`.

---

## API Endpoints

### Health & Auth

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Checks server and PostgreSQL status |
| `POST` | `/api/auth/register` | Public | Registers a new user |
| `POST` | `/api/auth/login` | Public | Logs in and returns a JWT |
| `GET` | `/api/auth/me` | JWT | Returns the authenticated user profile |

### Equipment (All Protected by JWT)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/equipment` | Add equipment (`name`, `type`, `status`) |
| `GET` | `/api/equipment` | List all equipment records |
| `GET` | `/api/equipment/:id` | Get one equipment record by ID |
| `PUT` | `/api/equipment/:id` | Update equipment details |
| `PATCH` | `/api/equipment/:id/status` | Update only equipment `status` |
| `DELETE` | `/api/equipment/:id` | Delete equipment by ID |

**Allowed Status Values:** `Available`, `In Use`, `Under Maintenance`

---

## Socket.IO Real-Time Updates

- Socket.IO attaches to the same HTTP server on `PORT` (`5000`).
- Every socket handshake must include a valid JWT in `socket.handshake.auth.token` (or `Authorization: Bearer <token>`).
- Events are emitted **only after** PostgreSQL queries succeed:
  - `equipment:created` — `{ equipment }`
  - `equipment:updated` — `{ equipment }`
  - `equipment:statusUpdated` — `{ equipment }`
  - `equipment:deleted` — `{ deletedId }`

---

## Database Schema

Tables are automatically verified/created at backend startup via `backend/src/config/initDb.js` (`CREATE TABLE IF NOT EXISTS`):

- **`users`**: `id` (`SERIAL PRIMARY KEY`), `name` (`VARCHAR(100)`), `email` (`VARCHAR(255) UNIQUE`), `password_hash` (`TEXT`), `created_at` (`TIMESTAMP`)
- **`equipment`**: `id` (`SERIAL PRIMARY KEY`), `name` (`VARCHAR(150)`), `type` (`VARCHAR(100)`), `status` (`VARCHAR(30) CHECK IN ('Available', 'In Use', 'Under Maintenance')`), `created_by` (`INTEGER REFERENCES users(id) ON DELETE SET NULL`), `created_at` (`TIMESTAMP`), `updated_at` (`TIMESTAMP`)

> Note: `backend/src/config/db.js` enables SSL (`rejectUnauthorized: false`) for cloud PostgreSQL hosts such as Neon.

---

## Screenshots

- _[Login Page Screenshot Placeholder]_
- _[Equipment Dashboard Screenshot Placeholder]_
- _[Real-Time Two-Tab Sync Screenshot Placeholder]_
