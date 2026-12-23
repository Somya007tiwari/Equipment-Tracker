# EyeROV Equipment Tracker

A full-stack web application for tracking marine robotics equipment inventory and live operational statuses in real time. Built as a take-home assignment for a Full Stack Developer Internship.

## Main Features

- **User Authentication:** Registration, login, and session verification using bcryptjs password hashing and JWT tokens.
- **Protected Dashboard:** Authenticated access with summary statistics (Total, Available, In Use, Under Maintenance).
- **Equipment Management (CRUD):** Add, view, edit, delete, and update equipment status stored in PostgreSQL.
- **Search & Status Filtering:** Search equipment by name and filter by status.
- **Real-Time Sync (Socket.IO):** Changes broadcast instantly to all connected browser tabs.
- **Responsive UI:** Clean navy-and-white layout supporting desktop, tablet, and mobile screens.

## Technology Stack

- **Backend:** Node.js, Express.js, PostgreSQL, Socket.IO, JWT, bcryptjs, dotenv, cors.
- **Frontend:** React.js, Vite, React Router, socket.io-client, CSS.

## Installation & Setup

### Prerequisites

- Node.js (v18+ recommended)
- npm
- PostgreSQL or a cloud PostgreSQL database such as Neon

### 1. Backend Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Configure `backend/.env` with your database credentials and a strong random JWT secret.

### 2. Frontend Setup

```powershell
cd ../frontend
npm install
Copy-Item .env.example .env
```

### 3. Environment Variables

Backend (`backend/.env`):

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eyerov_equipment_db
DB_USER=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Frontend (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000
```

Never commit actual `.env` files or real credentials.

## Running the Project Locally

**Terminal 1 — Backend**

```powershell
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.

To test real-time synchronization, open the application in two browser tabs.

### Socket.IO Test

With the backend running:

```powershell
cd backend
node test-socket.js
```

## API Endpoints

| Method | Endpoint                    | Description             |
| ------ | --------------------------- | ----------------------- |
| POST   | `/api/auth/register`        | Register a user         |
| POST   | `/api/auth/login`           | Login                   |
| GET    | `/api/auth/me`              | Get authenticated user  |
| POST   | `/api/equipment`            | Add equipment           |
| GET    | `/api/equipment`            | Get all equipment       |
| GET    | `/api/equipment/:id`        | Get equipment by ID     |
| PUT    | `/api/equipment/:id`        | Update equipment        |
| PATCH  | `/api/equipment/:id/status` | Update equipment status |
| DELETE | `/api/equipment/:id`        | Delete equipment        |

Equipment API routes require JWT authentication.

## Socket.IO Real-Time Events

- `equipment:created`
- `equipment:updated`
- `equipment:statusUpdated`
- `equipment:deleted`

Socket connections require a valid JWT.

## Database

PostgreSQL stores user and equipment records. Database tables are verified or created automatically when the backend starts.

Cloud PostgreSQL providers such as Neon are supported through SSL configuration.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private routes.
- Environment variables store sensitive configuration.
- Actual `.env` files are excluded from Git.

## Author

**Somya Tiwari**

GitHub: https://github.com/Somya007tiwari

---

Built with React.js, Node.js, Express.js, PostgreSQL, and Socket.IO.
