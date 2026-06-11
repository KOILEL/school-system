# School Management System (MVP)

A minimal school management system with a **React** frontend, a **Node/Express** REST API, and a **PostgreSQL** database. This MVP covers three core areas:

- **Students** — create, edit, delete, and list students; filter by class.
- **Classes** — create, edit, delete classes; see student counts.
- **Attendance** — pick a class and date, then mark each student present / absent / late and save.

## Project structure

```
school-system/
├── server/          # Express + PostgreSQL API
│   ├── src/
│   │   ├── index.js         # app entry / routes wiring
│   │   ├── db/
│   │   │   ├── pool.js      # pg connection pool
│   │   │   ├── schema.sql   # database schema
│   │   │   ├── migrate.js   # applies schema.sql
│   │   │   └── seed.js      # demo data
│   │   └── routes/          # students, classes, attendance
│   └── .env.example
└── client/          # React (Vite) frontend
    ├── src/
    │   ├── pages/           # Dashboard, Students, Classes, Attendance
    │   ├── api.js           # API client
    │   └── App.jsx
    └── .env.example
```

## Prerequisites

- Node.js 18+ (developed on Node 22)
- PostgreSQL 14+

## Setup

### 1. Database

Create a database and user (adjust names/passwords as you like):

```sql
CREATE USER schooladmin WITH PASSWORD 'schoolpass';
CREATE DATABASE school_db OWNER schooladmin;
```

### 2. Backend

```bash
cd server
cp .env.example .env        # edit DATABASE_URL if needed
npm install
npm run migrate             # create tables
npm run seed                # optional: load demo data
npm run dev                 # starts API on http://localhost:4000
```

### 3. Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev                 # starts UI on http://localhost:5173
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` to the backend on port 4000, so no extra CORS config is needed in development.

## API overview

| Method | Endpoint                                   | Description                          |
| ------ | ------------------------------------------ | ------------------------------------ |
| GET    | `/api/health`                              | Health check                         |
| GET    | `/api/classes`                             | List classes (with student counts)   |
| POST   | `/api/classes`                             | Create a class                       |
| PUT    | `/api/classes/:id`                         | Update a class                       |
| DELETE | `/api/classes/:id`                         | Delete a class                       |
| GET    | `/api/students?class_id=`                  | List students (optional class filter)|
| POST   | `/api/students`                            | Create a student                     |
| PUT    | `/api/students/:id`                        | Update a student                     |
| DELETE | `/api/students/:id`                        | Delete a student                     |
| GET    | `/api/attendance?date=&class_id=`          | List attendance records              |
| GET    | `/api/attendance/roster?class_id=&date=`   | Roster + status for a class/date     |
| POST   | `/api/attendance`                          | Upsert one attendance record         |
| POST   | `/api/attendance/bulk`                     | Upsert many records for a date       |

## Scripts

Backend (`server/`):

- `npm run dev` — start API with file watching
- `npm run migrate` — apply the schema
- `npm run seed` — load demo data
- `npm run lint` — lint the server code

Frontend (`client/`):

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run lint` — lint the client code
