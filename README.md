# Property Management System — Frontend

A React + TypeScript admin frontend for the existing Spring Boot Property Management API.

## Highlights

- The Overview page is the post-login landing page. It shows live totals for users, units, unit types, and residents; each card links to its table.
- Search terms and pagination are kept independently for each table.
- Demo users can view the Users table but cannot add, edit, or delete users. They can manage units, unit types, and residents.
- Uses a responsive navy-and-blue interface with Inter body text and Manrope headings.
- The login page identifies the app as Test Version 1.1 and links to the maintainer's GitHub profile.
- Includes a Vercel SPA rewrite so direct navigation and refreshes on React Router pages load correctly.

## Requirements

- Node.js 20+
- npm
- Backend running locally at `http://localhost:8080`

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, copy the example file with:

```powershell
Copy-Item .env.example .env
```

Open `http://localhost:5173`.

Set `VITE_API_BASE_URL` in `.env` if your backend is hosted elsewhere. The value should include `/api/v1`, for example:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Backend API integration

This project uses the endpoints documented in the backend README:

- `POST /auth/login`
- `POST /auth/demo` (optional restricted demo access)
- `GET /users` (ADMIN and DEMO); `POST /users`; `PUT, DELETE /users/{id}` (ADMIN only)
- `GET, POST /units`; `PUT, DELETE /units/{id}`; `GET /units/options?search=...`
- `GET, POST /unit-types`; `PUT, DELETE /unit-types/{id}`; `GET /unit-types/options`
- `GET, POST /residents`; `PUT, DELETE /residents/{id}`

List endpoints are called with `search`, zero-based `page`, and a page size. Table views use `size=10`; the Overview totals request only one row per list and reads `totalElements`. A bearer token is stored in browser local storage and attached to business API requests.

## Important backend contract notes

- Login expects `{ "username": "...", "password": "..." }`. The UI accepts either `accessToken` or `token` in the login response. If your backend returns a differently named token property, adjust `authApi.login` in `src/api.ts`.
- The Quick Demo Test User button calls `/auth/demo`; enable and seed the optional demo role in the backend before using it. Demo users can view the Users table read-only and manage units, unit types, and residents.
- Unit and resident request bodies follow the backend README examples: `{ name, unitTypeId }` and `{ firstName, lastName, contactNo, email, unitId }`.
- The unit type options endpoint is expected to return an array of `{ id, name }`; the unit options endpoint is expected to return an array of units with `{ id, name }`. Adjust the response adapters if your backend wraps these arrays.
- The Units dashboard displays a unit type name from `unitTypeName`, `unitType.name`, or a lookup of `unitTypeId` against the unit type options.
- User passwords must be at least 12 characters. On edits, leave the password blank to keep the current password; a supplied password shorter than 12 characters is rejected with a specific validation message.
- In the Users dashboard, the signed-in admin cannot delete their own account, and the `superadmin` account cannot be deleted. The username of the signed-in account and the `superadmin` username cannot be changed; other admins can change another admin's username. First and last names remain editable, including for the signed-in admin and `superadmin`.
- These account protections are enforced in the frontend only. The backend remains the authoritative security boundary and must enforce the same restrictions.
- The backend README states that unit owner is derived from the first resident assigned to the unit. This frontend displays the `owner` / `ownerName` field if supplied by the backend; confirm the actual list DTO field name and adapt the table if it differs.
- A valid login token is required to access the frontend. The backend enforces role permissions; client-side checks are not a substitute for server-side authorization.
- Demo access is restricted by backend endpoint authorization; Users are GET-only for the demo role, while all user-management writes remain admin-only.

## Build

```bash
npm run build
```

## Deploy to Render

Create a Static Site from this repository (or its frontend directory). The included `render.yaml` builds the Vite app from `dist` and rewrites requests to `index.html`, so refreshing client-side routes such as `/units` loads the React app instead of returning a host-level 404.

## Troubleshooting

- `401`: sign in again; the token may have expired.
- `403`: check the user's backend authorities and the security rules for that endpoint. Swagger's Authorize input per the backend README should receive the token without the `Bearer ` prefix; this frontend adds the prefix automatically.
- CORS error: set the backend `APP_CORS_ALLOWED_ORIGINS` to include `http://localhost:5173`, then restart the backend.
- Connection error: confirm the backend is running and `VITE_API_BASE_URL` points to the correct API base.
