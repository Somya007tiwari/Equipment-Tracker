# Equipment Tracker

A full-stack web application for managing and tracking equipment efficiently. The application provides secure authentication, equipment management, status tracking, and real-time updates.

## Features

- **User Authentication:** Secure registration and login using JWT and bcrypt password hashing.
- **Equipment Management:** Add, view, update, and delete equipment.
- **Equipment Status Tracking:** Track equipment as Available, In Use, or Under Maintenance.
- **Dashboard:** View equipment statistics and status summaries.
- **Search and Filtering:** Find equipment and filter by status.
- **Real-Time Updates:** Socket.IO synchronizes equipment changes across multiple connected clients.
- **Protected Routes:** Only authenticated users can access the equipment dashboard and APIs.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Socket.IO Client

**Backend**
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt
- Socket.IO

## Project Structure

```text
Equipment-Tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Somya007tiwari/Equipment-Tracker.git
cd Equipment-Tracker
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your PostgreSQL database and environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eyerov_equipment_db
DB_USER=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start the backend using the script configured in `backend/package.json`.

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using the frontend `.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

`http://localhost:5173`

## API Features

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get authenticated user |
| POST | `/api/equipment` | Add equipment |
| GET | `/api/equipment` | Get all equipment |
| GET | `/api/equipment/:id` | Get equipment by ID |
| PUT | `/api/equipment/:id` | Update equipment |
| PATCH | `/api/equipment/:id/status` | Update equipment status |
| DELETE | `/api/equipment/:id` | Delete equipment |

Equipment API routes require JWT authentication.

## Real-Time Events

The application uses Socket.IO to broadcast equipment changes:

- `equipment:created`
- `equipment:updated`
- `equipment:statusUpdated`
- `equipment:deleted`

## Security

- Passwords are hashed using bcrypt.
- JWT-based authentication protects private routes.
- Environment variables are used for sensitive configuration.
- Actual `.env` files are excluded from Git.

## Future Improvements

- Role-based access control.
- Equipment maintenance history.
- Image uploads for equipment.
- Advanced reporting and analytics.
- Cloud deployment.

## Author

**Somya Tiwari**

- GitHub: [Somya007tiwari](https://github.com/Somya007tiwari)

---

*Built as a full-stack equipment management project using React.js, Node.js, Express.js, PostgreSQL, and Socket.IO.*
