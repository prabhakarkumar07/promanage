# ProManager User Manual

## Overview

ProManager is a React + Vite front-end for a project and issue management system. It provides:

- User authentication and session restoration
- Project listing, creation, archiving, and member management
- Issue creation, viewing, filtering, and status transition
- Notifications and unread count display
- Admin management for tenants and user roles

The application is built with:

- React 18
- Vite
- Redux Toolkit
- Axios
- Tailwind CSS

## Setup

### Installation

1. Open a terminal in `promanage/`
2. Install dependencies:

```bash
npm install
```

### Run the application

```bash
npm run dev
```

This starts the Vite development server.

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Environment

The app reads the API base URL from `VITE_API_BASE_URL`.
If that environment variable is missing, it defaults to:

```text
http://localhost:8080
```

## Project structure

Key folders and files:

- `src/`
  - `api/` — API client modules and Axios setup
  - `components/` — reusable UI components and layout
  - `hooks/` — custom hooks and formatters
  - `pages/` — screen-level pages for routes
  - `routes/` — React Router route definitions and guards
  - `services/` — token storage and API error handling
  - `store/` — Redux store and feature slices
  - `styles/` — global styles

## Authentication flow

### How auth works

- `src/services/tokenService.js` stores access and refresh tokens in `localStorage`.
- `src/api/axiosInstance.js` sets `withCredentials: true` and attaches an access token to requests.
- On app start, `AppInit` dispatches `restoreSession()`.
- `restoreSession` uses `authApi.refresh()` to restore authentication if an access token or refresh token exists.
- If refresh fails, auth state is cleared and the user is logged out.

### Login / register

- Login: `/login`
- Register: `/register`

Successful login stores tokens and redirects the user to `/dashboard`.

### Protected routing

- `ProtectedRoute` blocks access until session restoration completes.
- If the user is not authenticated, they are redirected to `/login`.
- `AdminRoute` restricts tenant and user pages to admin roles only.

## Main pages and workflows

### Dashboard

Available at `/dashboard`.

Features:

- Shows project, issue, and status summary cards
- Displays recent issues and active projects
- Links to project listing and project detail pages

### Projects list

Available at `/projects`.

Supports:

- Searching projects
- Filtering to "My Projects"
- Paging through results
- Creating new projects
- Archiving projects
- Opening project detail pages

Project create data includes:

- `key` — project code like `PROJ`
- `name`
- `description`
- `visibility` (`PRIVATE`, `INTERNAL`, `PUBLIC`)

### Project details

Available at `/projects/:id`.

Supports:

- Viewing project metadata
- Listing project issues
- Filtering issues by type and priority
- Creating new issues for the project

New issue fields:

- `title`
- `type` (`EPIC`, `STORY`, `TASK`, `BUG`, `SUB_TASK`)
- `priority` (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `NONE`)
- `description`

### Issue detail

Available at `/issues/:id`.

Supports:

- Viewing issue metadata and description
- Checking status, priority, type, reporter, assignee, and project
- Viewing attachments with upload/download/delete support
- Transitioning issue status by entering a `statusId`

### Notifications

Notifications appear in the topbar.

- Unread count is fetched every 30 seconds
- The notification panel loads recent notifications
- Users can mark all notifications as read

### Admin pages

Admin-only pages are available if the signed-in user has `ADMIN` or `SUPERADMIN` roles.

#### Tenants

Available at `/admin/tenants`.

Supports:

- Viewing tenants
- Creating tenants with `slug`, `name`, and `plan`
- Deactivating active tenants

#### Users

Available at `/admin/users`.

Supports:

- Viewing users and their roles
- Editing user roles via a modal

## API reference

The front-end uses the following API modules in `src/api/`.

### Auth

- `authApi.register(data)` — `POST /api/v1/auth/register`
- `authApi.login(data)` — `POST /api/v1/auth/login`
- `authApi.refresh()` — `POST /api/v1/auth/refresh`
- `authApi.logout(data)` — `POST /api/v1/auth/logout`
- `authApi.logoutAll()` — `POST /api/v1/auth/logout-all`

### Projects

- `projectApi.list(params)` — `GET /api/v1/projects`
- `projectApi.create(data)` — `POST /api/v1/projects`
- `projectApi.getById(id)` — `GET /api/v1/projects/{id}`
- `projectApi.update(id, data)` — `PUT /api/v1/projects/{id}`
- `projectApi.archive(id)` — `DELETE /api/v1/projects/{id}`
- `projectApi.addMember(id, data)` — `POST /api/v1/projects/{id}/members`
- `projectApi.removeMember(id, uid)` — `DELETE /api/v1/projects/{id}/members/{uid}`

### Issues

- `issueApi.list(params)` — `GET /api/v1/issues`
- `issueApi.create(data)` — `POST /api/v1/issues`
- `issueApi.getById(id)` — `GET /api/v1/issues/{id}`
- `issueApi.getByKey(key)` — `GET /api/v1/issues/key/{key}`
- `issueApi.update(id, data)` — `PUT /api/v1/issues/{id}`
- `issueApi.transition(id, data)` — `POST /api/v1/issues/{id}/transitions`
- `issueApi.delete(id)` — `DELETE /api/v1/issues/{id}`
- `issueApi.search(params)` — `GET /api/v1/issues/search`

### Attachments

- `attachmentApi.upload(issueId, formData)` — `POST /api/v1/issues/{issueId}/attachments`
- `attachmentApi.list(issueId)` — `GET /api/v1/issues/{issueId}/attachments`
- `attachmentApi.downloadUrl(id)` — `GET /api/v1/attachments/{id}/download-url`
- `attachmentApi.delete(id)` — `DELETE /api/v1/attachments/{id}`

### Users

- `userApi.me()` — `GET /api/v1/users/me`
- `userApi.getById(id)` — `GET /api/v1/users/{id}`
- `userApi.list(params)` — `GET /api/v1/users`

### Notifications

- `notificationApi.list(params)` — `GET /api/v1/notifications`
- `notificationApi.markRead()` — `POST /api/v1/notifications/mark-read`
- `notificationApi.unreadCount()` — `GET /api/v1/notifications/unread-count`

### Admin

- `adminApi.listTenants(params)` — `GET /api/v1/admin/tenants`
- `adminApi.createTenant(data)` — `POST /api/v1/admin/tenants`
- `adminApi.deactivateTenant(id)` — `PATCH /api/v1/admin/tenants/{id}/deactivate`
- `adminApi.updateUserRoles(id, data)` — `PATCH /api/v1/admin/users/{id}/roles`

## Notes for developers

### Store structure

- `src/store/store.js` configures the Redux store with slices for `auth`, `project`, `issue`, `user`, `notification`, and `admin`.
- Slices use `createAsyncThunk` to call APIs and manage loading/error states.

### Route guards

- `ProtectedRoute` blocks public access until session restoration finishes.
- `AdminRoute` restricts admin pages to users with the correct roles.

### Error handling

- `src/services/apiErrorHandler.js` shows toast messages for API failures.
- Server errors (`5xx`) display `Server error. Please try again.`
- `401` errors are handled by Axios refresh logic.

### Token handling

- Access tokens are retrieved from `localStorage` and sent on each request.
- `restoreSession()` attempts to restore auth using `authApi.refresh()` on page load.
- `axiosInstance` is configured to refresh tokens automatically for expired sessions.

## Common user workflows

### Signing in

1. Open `/login`
2. Enter `Workspace`, `Email or Username`, and `Password`
3. On success, you are redirected to `/dashboard`

### Creating a project

1. Open `/projects`
2. Click `New Project`
3. Enter `Key`, `Name`, `Visibility`, and optional `Description`
4. Save the project

### Creating an issue

1. Open a project from `/projects`
2. Click `New Issue`
3. Enter title, type, priority, and optional description
4. Save the issue

### Viewing an issue

1. Click an issue from a project or dashboard
2. Review details, attachments, and status
3. Use `Transition` to change issue status

### Managing notifications

- The bell icon in the topbar fetches unread counts and loads recent notifications.
- Click `Mark all read` to clear unread count.

### Admin tasks

- Admin users can manage tenants and users in the sidebar.
- Tenants can be created or deactivated.
- User roles can be edited by admins.

## Troubleshooting

- If the app shows `Restoring session…` for a long time, check that the backend is reachable at `VITE_API_BASE_URL`.
- If protected pages return `401`, make sure the access token is present and token refresh is functioning.
- If logout shows a server error, client auth state is still cleared and you may still need to retry against the backend.

## File locations for common tasks

- UI and layout: `src/components/layout/`
- Page routes: `src/pages/`
- API client methods: `src/api/`
- State management: `src/store/slices/`
- Route guards: `src/routes/`
- Token handling: `src/services/tokenService.js`
- Global API error handling: `src/services/apiErrorHandler.js`

## Summary

This project provides a modern React-based interface for managing projects, issues, notifications, and tenant/user administration. The user manual above covers installation, main flows, API endpoints, and developer guidance to help both users and maintainers work with the app.
