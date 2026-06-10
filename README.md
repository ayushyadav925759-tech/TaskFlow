# TaskFlow

TaskFlow is a full-stack project management web application.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS, React Router, React Hook Form, Zod, TanStack Query, DnD.
- Backend: Node.js, Express, PostgreSQL, JWT Authentication.

## Setup

1. Make sure you have PostgreSQL running locally or via Docker.
2. Ensure you have Node.js v20+ installed.

### Backend Setup
1. `cd backend`
2. `npm install`
3. Configure your `.env` (check `src/config/env.js` for required variables).
4. Run migrations: `npm run migrate`
5. Start dev server: `npm run dev`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. Configure your `.env` file (`VITE_API_URL=http://localhost:5000/api`).
4. Start dev server: `npm run dev`

### Default Ports
- Frontend: http://localhost:3000 (Vite)
- Backend: http://localhost:5000
