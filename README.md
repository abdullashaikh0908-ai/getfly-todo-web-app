# GetFly Technologies — Personal To-Do App

A multi-user personal task management application built for the internship assignment. Each account can access and manage only its own tasks.

## Tech stack
- Frontend: React 18, Vite, React Router, Axios, Lucide icons
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT and bcrypt password hashing

## Features
- User registration, login and logout
- JWT-protected API endpoints
- Create, view, edit, delete, complete and reopen tasks
- Task title, description, priority and due date/time
- Pending, completed, overdue and upcoming filters
- Search, priority filtering and sorting
- Dashboard task statistics
- Profile name and email update, duplicate-email protection, and password change after current-password verification
- Backend-enforced task ownership on every task read/update/delete
- Helmet security headers, API rate limiting and request validation

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- MongoDB local installation or a MongoDB Atlas database

## 1. Configure MongoDB

For local MongoDB, start the MongoDB service. The default connection string in the example environment file is:

`mongodb://127.0.0.1:27017/getfly_todo`

Alternatively, create a MongoDB Atlas cluster and use its connection string.

## 2. Start the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and edit the values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/getfly_todo
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Use a unique, randomly generated JWT secret of at least 32 characters. Never commit `.env` or real credentials to GitHub.

Run the API:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

## 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run the React app:

```bash
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## API reference

All routes are prefixed with `/api`.

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create account; returns token and user |
| POST | `/auth/login` | No | Sign in; returns token and user |
| GET | `/auth/me` | Yes | Get current account |
| PATCH | `/auth/profile` | Yes | Update current user's name and email address |
| PATCH | `/auth/password` | Yes | Change current user's password |

### Tasks
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/tasks` | Yes | List own tasks; supports query filters |
| GET | `/tasks/stats` | Yes | Current user's task counts |
| POST | `/tasks` | Yes | Create a task |
| PATCH | `/tasks/:id` | Yes | Update own task or completion state |
| DELETE | `/tasks/:id` | Yes | Delete own task |

List query parameters:
- `status`: `all`, `pending`, `completed`, `overdue`, `upcoming`
- `priority`: `low`, `medium`, `high`
- `search`: searches title and description
- `sort`: `dueDate`, `newest`, `priority`

Send the token in the request header: `Authorization: Bearer <token>`.

Example task JSON:

```json
{
  "title": "Finish internship project",
  "description": "Complete API and test the frontend",
  "priority": "high",
  "dueDate": "2026-12-25T12:00:00.000Z"
}
```

## Privacy and authorization design

- The JWT identifies the signed-in user. Protected middleware verifies the token and loads that account.
- A task is stored with a required `user` ObjectId.
- Task listing and statistics always include `user: req.user._id` in their database filters.
- Updates and deletes use both the task ID and the authenticated user's ID in the database query. A user cannot modify another user's task by guessing its ID.
- The client does not send a user ID when creating tasks; the backend assigns ownership from the verified session.
- There is no admin route, task sharing or task assignment feature.

## Manual test checklist

1. Register User A and create two tasks.
2. Register User B in another browser/incognito session and confirm User A's tasks are not visible.
3. As User B, try a PATCH and DELETE request using a task ID created by User A; both should return `404 Task not found`.
4. Confirm a user can create, edit, complete, reopen and delete their own tasks.
5. Test pending, completed, overdue, upcoming, search and priority filters.
6. Update the profile name and change the password.
7. Sign out and confirm protected pages redirect to login.

## Suggested GitHub submission

Push this project as one repository with the `frontend/` and `backend/` folders. Include this README and screenshots of registration/login, dashboard, task management and profile pages. Do not upload `.env`, database credentials, JWT secrets or real user data.

## Before production deployment

Set a strong secret, use HTTPS, configure exact production CORS origins, use a managed MongoDB deployment with backups, and consider refresh-token rotation / secure httpOnly cookie authentication for a production-grade session design. The current assignment implementation uses a short-lived-in-practice configurable JWT stored by the frontend in localStorage; protect the deployment accordingly.


## Profile management

The Profile page lets an authenticated user update their name and email address and change their password after confirming the current password. Profile updates are saved to MongoDB, and email addresses are checked for duplicates.
