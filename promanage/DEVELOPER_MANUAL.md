# ProManage Frontend Developer Manual

This guide is for developers working on the ProManage React frontend.

## Project Overview

The frontend is a Vite + React 18 application for the ProManage project management system. It talks to the Spring Boot backend through versioned REST endpoints under `/api/v1`.

Core stack:

- React 18
- Vite
- React Router
- Redux Toolkit
- Axios
- Tailwind CSS
- Headless UI
- Heroicons

Default local URL:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

## Directory Layout

```text
promanage/
  src/
    api/          Axios client and endpoint wrappers
    assets/       Static frontend assets
    components/   Shared and feature components
    hooks/        Reusable React hooks
    pages/        Route-level screens
    routes/       Route definitions and guards
    services/     Token and API error handling helpers
    store/        Redux store and slices
    styles/       Global styling entry points
  public/         Public static files
  dist/           Production build output
```

Important files:

- `src/api/axiosInstance.js`: central Axios instance, auth header injection, refresh-token retry handling, and global error handling.
- `src/api/*.js`: endpoint wrapper modules. Prefer using these instead of raw Axios calls inside components.
- `src/store/store.js`: Redux store setup.
- `src/store/slices/*.js`: async thunks and feature state.
- `src/routes`: application routing and protected route behavior.
- `test-endpoints.js`: live backend endpoint smoke test.
- `.env`: frontend environment values.
- `vite.config.js`: Vite config, alias, dev server port, and API proxy.

## Prerequisites

Install these before starting:

- Node.js 18 or newer
- npm
- Running ProManage backend on `http://localhost:8080`

The app expects the backend database to contain a tenant and users. The backend dev seed normally provides:

- Tenant: `acme`
- Admin email: `admin@acme.com`
- Admin password: `Admin1234!`

## Setup

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Build for production:

```powershell
npm run build
```

Preview the production build:

```powershell
npm run preview
```

Run lint:

```powershell
npm run lint
```

## Environment Variables

Configured in `.env`:

```text
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_NAME=ProManage
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Project Management Tool
VITE_APP_AUTHOR=ProManage Team
```

`VITE_API_BASE_URL` is used by `src/api/axiosInstance.js`. In development, Vite also proxies `/api` to the backend target configured in `vite.config.js`.

## API Layer

All backend calls should go through `src/api`.

Current API modules:

- `authApi.js`: register, login, refresh, logout, logout-all
- `projectApi.js`: list, create, get, update, archive, add/remove members
- `issueApi.js`: list, create, get, update, transition, delete, search
- `attachmentApi.js`: upload, list, download URL, delete
- `userApi.js`: current user, list users, get user
- `notificationApi.js`: list, unread count, mark read
- `adminApi.js`: tenants and role administration

Guidelines:

- Do not call `axios` directly from pages or components unless there is a strong reason.
- Add new backend endpoints to a feature API module first.
- Keep request payload names aligned with backend DTO field names.
- Keep pagination params as `page` and `size`.
- Keep auth-required calls behind the shared Axios instance so refresh handling stays consistent.

## Authentication Flow

Login sends:

```json
{
  "tenantSlug": "acme",
  "emailOrUsername": "admin@acme.com",
  "password": "Admin1234!"
}
```

The backend returns `accessToken`, `refreshToken`, `expiresIn`, and `user`.

The frontend stores tokens through `tokenService` and the Axios interceptor:

- Adds `Authorization: Bearer <accessToken>` on requests.
- On `401`, calls `/api/v1/auth/refresh`.
- Retries the original request with the new access token.
- Dispatches `auth:logout` when refresh fails.

## State Management

Redux Toolkit is used for server-backed state.

Pattern:

1. Define an async thunk in `src/store/slices/<feature>Slice.js`.
2. Call the matching API wrapper.
3. Store loading, result, pagination, and error state in the slice.
4. Components call thunks through `useDispatch`.
5. Components read state through `useSelector`.

Example feature areas:

- `authSlice`: login/register/session state
- `projectSlice`: project list and selected project
- `issueSlice`: issue list, selected issue, search results, filters
- `userSlice`: user list and current user
- `notificationSlice`: notifications and unread count
- `adminSlice`: tenant/admin data

## Routing And Pages

Route-level UI lives in `src/pages`.

Common screens:

- `auth/LoginPage.jsx`
- `auth/RegisterPage.jsx`
- `dashboard/DashboardPage.jsx`
- `dashboard/ProfilePage.jsx`
- `projects/ProjectListPage.jsx`
- `projects/ProjectDetailPage.jsx`
- `issues/IssueDetailPage.jsx`
- `admin/AdminUsersPage.jsx`
- `admin/TenantsPage.jsx`

Shared layout components live in `src/components/layout`.

## UI Components

Shared components live in `src/components/common/index.jsx`. Prefer reusing these before introducing new local UI primitives:

- Modal
- Form fields
- Select controls
- Data table
- Pagination
- Badges
- Skeleton states

Feature-specific components live under:

- `src/components/issue`
- `src/components/project`

## Backend Endpoint Contract

The frontend expects these primary routes:

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
POST   /api/v1/auth/logout-all

GET    /api/v1/users/me
GET    /api/v1/users
GET    /api/v1/users/{id}

GET    /api/v1/projects
POST   /api/v1/projects
GET    /api/v1/projects/{id}
PUT    /api/v1/projects/{id}
DELETE /api/v1/projects/{id}
POST   /api/v1/projects/{id}/members
DELETE /api/v1/projects/{id}/members/{userId}

GET    /api/v1/issues
POST   /api/v1/issues
GET    /api/v1/issues/{id}
GET    /api/v1/issues/key/{key}
PUT    /api/v1/issues/{id}
POST   /api/v1/issues/{id}/transitions
DELETE /api/v1/issues/{id}
GET    /api/v1/issues/search

POST   /api/v1/issues/{issueId}/attachments
GET    /api/v1/issues/{issueId}/attachments
GET    /api/v1/attachments/{id}/download-url
DELETE /api/v1/attachments/{id}

GET    /api/v1/notifications
GET    /api/v1/notifications/unread-count
POST   /api/v1/notifications/mark-read

GET    /api/v1/admin/tenants
POST   /api/v1/admin/tenants
PATCH  /api/v1/admin/tenants/{id}/deactivate
PATCH  /api/v1/admin/users/{id}/roles
```

`GET /api/v1/issues` supports both tenant-wide lists and project-filtered lists. Pass `projectId` when the UI is inside a project detail view. Omit it for dashboard-style recent issue lists.

## Endpoint Smoke Testing

The repo includes a live API smoke script:

```powershell
node test-endpoints.js
```

To point it at another backend:

```powershell
$env:API_BASE_URL = "http://localhost:18080"
node test-endpoints.js
```

This script logs in with the dev seed credentials, then exercises safe endpoint flows. It skips file upload and destructive admin actions.

## Development Workflow

Recommended feature workflow:

1. Confirm the backend endpoint path, method, request body, and response shape.
2. Add or update the wrapper in `src/api`.
3. Add or update a Redux thunk if the result is stored globally.
4. Build UI against existing common components.
5. Handle loading, empty, and error states.
6. Run `npm run build`.
7. If backend is running, run `node test-endpoints.js` for smoke coverage.

## Common Troubleshooting

Backend connection errors:

- Check `VITE_API_BASE_URL`.
- Confirm backend is running on port `8080`.
- Confirm CORS is enabled on the backend.

Repeated logout or refresh failure:

- Confirm `/api/v1/auth/refresh` returns `accessToken`.
- Clear browser storage and log in again.
- Confirm access and refresh tokens are not expired.

Project or issue actions return `403`:

- Confirm the logged-in user has the required role/authority.
- In dev, use the seeded admin account first.

Empty issue list:

- For project pages, confirm `projectId` is passed.
- For dashboard, confirm the backend supports tenant-wide `GET /api/v1/issues`.

Build fails on imports:

- Use the `@` alias for `src`, for example `@/api/projectApi`.
- Confirm the target file exports the requested symbol.

## Coding Guidelines

- Keep API paths centralized in `src/api`.
- Keep route pages thin; move repeated UI into components.
- Keep thunks focused on one backend action.
- Keep error handling consistent through `apiErrorHandler`.
- Use existing badges, tables, modal, select, and form field components.
- Avoid storing duplicate server data in multiple slices unless the UX needs it.

