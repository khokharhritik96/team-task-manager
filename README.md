# Team Task Manager

A full-stack team task management application with authentication, project & team management, task tracking, and a dashboard with real-time stats.

## Live Demo

**URL**: https://app-production-4285.up.railway.app

**Test Credentials**:
- Email: `admin@test.com`
- Password: `password123`

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Zustand, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Auth**: JWT (JSON Web Tokens) with bcrypt password hashing
- **Deployment**: Railway

## Features

### Authentication & Authorization
- User registration and login with JWT tokens
- Role-based access control (Admin / Member)
- Project-level role checks (Owner / Admin / Member)

### Projects
- Create, update, and delete projects
- Add/remove team members
- Project-level task management

### Tasks
- Create tasks with title, description, priority, due date
- Assign tasks to team members
- Track status: Todo → In Progress → In Review → Done
- Filter by status, priority, and project
- Overdue task detection

### Dashboard
- Total tasks, in-progress, completed, and overdue counts
- Overdue tasks list with details

### Responsive Design
- Desktop: persistent sidebar navigation
- Tablet/Mobile: collapsible hamburger menu with overlay drawer

## Project Structure

```
task-manager/
├── server/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, RBAC, error handling
│   │   ├── models/         # Mongoose schemas (User, Project, Task)
│   │   ├── routes/         # API route definitions
│   │   └── utils/          # ApiError, catchAsync
│   ├── server.js           # Entry point
│   └── package.json
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components + layout
│   │   ├── lib/            # API client, utilities
│   │   ├── pages/          # Page components
│   │   ├── stores/         # Zustand state management
│   │   ├── router.jsx      # React Router config
│   │   └── main.jsx        # App entry
│   ├── vite.config.js
│   └── package.json
├── package.json            # Root scripts (build + start)
└── railway.json            # Railway deployment config
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Get current user |
| GET | `/api/v1/projects` | List user's projects |
| POST | `/api/v1/projects` | Create project |
| GET | `/api/v1/projects/:id` | Get project details |
| PUT | `/api/v1/projects/:id` | Update project |
| DELETE | `/api/v1/projects/:id` | Delete project |
| POST | `/api/v1/projects/:id/members` | Add member |
| DELETE | `/api/v1/projects/:id/members/:userId` | Remove member |
| GET | `/api/v1/projects/:projectId/tasks` | List project tasks |
| POST | `/api/v1/projects/:projectId/tasks` | Create task |
| GET | `/api/v1/projects/:projectId/tasks/:id` | Get task |
| PUT | `/api/v1/projects/:projectId/tasks/:id` | Update task |
| DELETE | `/api/v1/projects/:projectId/tasks/:id` | Delete task |
| GET | `/api/v1/tasks` | List all user tasks (filterable) |
| GET | `/api/v1/dashboard` | Dashboard statistics |
| GET | `/api/v1/users` | List all users |

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### Setup

```bash
# Clone the repo
git clone https://github.com/khokharhritik96/team-task-manager.git
cd team-task-manager

# Install dependencies
cd server && npm install && cd ..
cd client && npm install && cd ..

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret

# Start backend (port 5000)
cd server && node server.js

# Start frontend (port 5173) — in a separate terminal
cd client && npm run dev
```

Open http://localhost:5173 in your browser.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/taskmanager` |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRE` | Token expiration | `7d` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

## Deployment

Deployed on Railway with:
- **App service**: Serves both the Express API and the built React SPA
- **MongoDB service**: `mongo:7` image with authentication

The `railway.json` and root `package.json` handle the build pipeline:
1. Install deps for both server and client
2. Build the React frontend (`client/dist/`)
3. Start the Express server which serves the static files + API
