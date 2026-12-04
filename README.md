# Users directory

A small full-stack users directory built with PostgreSQL, Express, TypeScript, and React.

## Requirements

- Node.js 20 or newer
- PostgreSQL

## Run locally for development

1. Create a PostgreSQL database named `users_db` (or use an existing database).
2. Create your local environment file if it does not exist, then set `DATABASE_URL` to your PostgreSQL credentials:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

   Edit `.env` and replace `your_password` with your PostgreSQL password. If your password contains URL-reserved characters, URL-encode them.
3. Apply the schema (replace `your_postgres_user` with your PostgreSQL username):

   ```sh
   psql -U your_postgres_user -d users_db -f db/schema.sql
   ```

4. Install dependencies and start both apps:

   ```sh
   npm install
   npm run dev
   ```

The React app is available at <http://localhost:5173> and the development API at <http://localhost:3002>. The backend reads `DATABASE_URL` and `PORT` from `.env`.

Do not open `frontend/index.html` directly from disk. It is an app entry point for the Vite development server and uses TypeScript modules that browsers do not execute from `file://`.

## Production

Build and run the complete app from the project root:

```sh
npm run build
npm start
```

The Express server serves the built React app and API from the same origin. Set `DATABASE_URL` and `PORT` in the deployment environment. `npm start` requires the production build and a PostgreSQL database with `db/schema.sql` applied.

To share the app over the public internet, deploy the Node.js app and PostgreSQL database to an internet-accessible hosting provider. A LAN address such as `192.168.x.x` only works on that local network; it is not a public client URL. Never expose the development server or a local database directly to the public internet.

## Run with Docker Compose

Install Docker Desktop, set `POSTGRES_PASSWORD` in the root `.env` to a strong URL-safe password, then run:

```sh
docker compose up --build -d
```

Open <http://localhost:3002>. Compose starts the app and its own PostgreSQL container; it does not use or change a PostgreSQL service installed on the host. To stop it, run `docker compose down`. The database volume is retained; `docker compose down -v` deletes that container's database data.

For a hosted deployment, use the `Dockerfile` or configure the host to build with `npm ci && npm run build` and start with `npm start`. Set `DATABASE_URL` to the host's managed PostgreSQL connection string and apply `db/schema.sql` to that database. Set secrets in the hosting dashboard, not in source files.

This starter has no sign-in: anyone who can reach the deployed URL can view and add user records. Only deploy it publicly with data intended to be public.

## API

- `GET /api/users` — returns users ordered newest first.
- `POST /api/users` — creates a user from a JSON body such as `{"name":"Alex Morgan","email":"alex@example.com"}`.

Names and valid email addresses are required. Email addresses must be unique. Invalid input returns `400`; a duplicate email returns `409`.

## Production build

```sh
npm run build
```
