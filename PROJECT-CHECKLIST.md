# GetFly Personal To-Do App — Completion Checklist

## Included features
- [x] Register, sign in, sign out, and restore an authenticated session
- [x] JWT-protected API routes and bcrypt password hashing
- [x] View and update profile name and email
- [x] Prevent duplicate email addresses
- [x] Change password after verifying the current password
- [x] Create, list, edit, delete, complete, and reopen tasks
- [x] Task title, description, priority, and due date/time
- [x] Pending, completed, overdue, and upcoming task filters
- [x] Search, priority filtering, and sorting
- [x] Dashboard totals for total, pending, completed, overdue, and upcoming tasks
- [x] Per-user task ownership enforced by backend database queries
- [x] Responsive layout and browser favicon

## Before submission
1. Follow `README.md` to configure local MongoDB and run both applications.
2. Register two separate accounts and confirm that each account sees only its own tasks.
3. Test profile name/email changes and password changes.
4. Test task creation, editing, deletion, completion, reopening, search, and filters.
5. Capture screenshots of registration/login, dashboard, task list, and profile page.
6. Push the repository to GitHub. Do not commit `.env` files or real secrets.

## Verification note
Backend JavaScript syntax checks passed during packaging. A full frontend production build and live MongoDB integration test still need to be run on the development machine after dependencies are installed.
