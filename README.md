# fastapi-react-starter

A small, production-minded starter for FastAPI, React, and PostgreSQL with auth and a CRUD example, running in Docker in under two minutes.

[![CI](https://github.com/YOUR_USERNAME/fastapi-react-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/fastapi-react-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python 3.12](https://img.shields.io/badge/python-3.12-3776ab.svg)](https://www.python.org/)
[![Node 24](https://img.shields.io/badge/node-24-5fa04e.svg)](https://nodejs.org/)

> Using this as a template? Replace `YOUR_USERNAME` in the badge links above with your GitHub user or organization.

## Screenshot

<!-- Replace this placeholder: save a screenshot as docs/screenshot.png and uncomment the next line. -->
<!-- ![The items page](docs/screenshot.png) -->

_Screenshot coming soon. Add yours at `docs/screenshot.png`._

## Features

- Email and password auth with JWT access tokens and Argon2 password hashing
- Example `items` resource with full CRUD, per-user ownership, and limit/offset pagination
- SQLAlchemy 2.0 typed models, Alembic migrations that run on startup
- Consistent JSON errors (`{"detail": "..."}`) and OpenAPI docs with tags and summaries
- React 19, TypeScript strict mode, React Router, TanStack Query
- Protected routes, a typed fetch client, and loading, empty, and error states everywhere
- Plain CSS with variables, light and dark mode, keyboard and screen reader friendly forms
- Pytest suite against a real, isolated Postgres database
- Docker Compose for development (hot reload) and production (Uvicorn workers + nginx)
- GitHub Actions CI, Dependabot, issue and PR templates

## Quickstart

You need Docker with Compose v2.

```bash
git clone https://github.com/YOUR_USERNAME/fastapi-react-starter.git && cd fastapi-react-starter
cp .env.example .env
docker compose up
```

Then open:

| URL | What |
| --- | --- |
| http://localhost:5173 | React app (Vite dev server with hot reload) |
| http://localhost:8000/docs | Interactive API docs (Swagger UI) |
| http://localhost:8000/health | Health check, including the database |
| `localhost:5432` | PostgreSQL (user, password, and database from `.env`) |

Want sample data? In a second terminal run `make seed`, then log in as `demo@example.com` with password `demo-password`.

## Tech stack

| Layer | Choice |
| --- | --- |
| API | FastAPI, Pydantic v2, pydantic-settings |
| Database | PostgreSQL 16, SQLAlchemy 2.0, Alembic, psycopg 3 |
| Auth | OAuth2 password flow, PyJWT (HS256), Argon2 (argon2-cffi) |
| Backend tooling | Pytest, httpx2 (via Starlette's TestClient), Ruff, mypy |
| Frontend | React 19, TypeScript 6, Vite 8, React Router 8, TanStack Query 5 |
| Frontend tooling | ESLint, Prettier |
| Runtime | Docker, Uvicorn, nginx |
| CI | GitHub Actions, Dependabot |

## Project structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py            # Creates the FastAPI app: CORS, error handlers, routers
│   │   ├── seed.py            # Demo user and items (make seed)
│   │   ├── core/
│   │   │   ├── config.py      # Settings read from environment variables
│   │   │   ├── security.py    # Password hashing and JWT helpers
│   │   │   ├── deps.py        # Shared dependencies: DB session, current user
│   │   │   └── errors.py      # Makes every error look like {"detail": "..."}
│   │   ├── db/
│   │   │   ├── base.py        # Declarative base with constraint naming rules
│   │   │   └── session.py     # Engine and session factory
│   │   ├── models/            # SQLAlchemy tables (user.py, item.py)
│   │   ├── schemas/           # Pydantic request and response models
│   │   └── api/               # Routes: auth, users, items, health
│   ├── alembic/               # Migration environment and versions/
│   ├── tests/                 # Pytest suite and fixtures (conftest.py)
│   ├── alembic.ini
│   ├── pyproject.toml         # Dependencies and tool config (Ruff, mypy, pytest)
│   └── Dockerfile             # Multi-stage, non-root runtime image
├── frontend/
│   ├── src/
│   │   ├── main.tsx           # Providers: TanStack Query, router, auth
│   │   ├── App.tsx            # Route table
│   │   ├── api/               # Typed fetch client, token storage, endpoint functions
│   │   ├── hooks/             # useAuth, useItems, useForm
│   │   ├── components/        # Layout, route guards, forms, status states
│   │   ├── pages/             # Login, Register, Items, NotFound
│   │   └── styles/            # global.css with design tokens and dark mode
│   ├── nginx.conf.template    # Production server: static files plus /api proxy
│   ├── vite.config.ts         # Dev server and /api proxy
│   └── Dockerfile             # dev (Vite) and prod (nginx) targets
├── .github/                   # CI workflow, Dependabot, issue and PR templates
├── docker-compose.yml         # Development stack
├── docker-compose.prod.yml    # Production-like stack
├── .env.example               # Every setting, with safe development defaults
└── Makefile                   # Shortcuts for common tasks
```

## Environment variables

All settings live in `.env` (copied from `.env.example`). Docker Compose passes them to the containers.

| Variable | Default | Used by | Description |
| --- | --- | --- | --- |
| `ENVIRONMENT` | `development` | backend | `production` makes startup fail unless `SECRET_KEY` is a real secret. |
| `SECRET_KEY` | development value | backend | Signs JWTs. **Must be changed in production** (at least 32 random characters). |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | backend | How long a login lasts. |
| `CORS_ORIGINS` | `http://localhost:5173` | backend | Comma-separated browser origins allowed to call the API. |
| `DATABASE_URL` | local Postgres | backend | Used when the backend runs outside Docker. Compose builds it from the `POSTGRES_*` values. `postgres://` URLs are accepted. |
| `POSTGRES_USER` | `postgres` | db | Database user. |
| `POSTGRES_PASSWORD` | `postgres` | db | Database password. |
| `POSTGRES_DB` | `app` | db | Database name. Tests use `<name>_test`. |
| `POSTGRES_PORT` | `5432` | db | Host port for Postgres in development. |
| `WEB_CONCURRENCY` | `2` | backend (prod) | Number of Uvicorn worker processes. |
| `PORT` | `8000` / `80` | backend, frontend (prod) | Port to listen on. Set automatically by most hosts. |
| `BACKEND_URL` | `http://backend:8000` | frontend (prod) | Where nginx forwards `/api` requests. |
| `VITE_API_URL` | empty | frontend (build) | API origin if it is not served under `/api` on the same origin. |

## Common commands

`make up` starts the stack in the background. Every other target except `down` and `prod-up` runs inside the running containers.

| Command | What it does |
| --- | --- |
| `make up` | Build and start the dev stack in the background |
| `make down` | Stop the stack (`make down v=1` also deletes the database volume) |
| `make logs` | Follow logs from all services |
| `make test` | Run the backend tests |
| `make lint` | Ruff, mypy, ESLint, Prettier check, and TypeScript check |
| `make format` | Auto-format backend and frontend code |
| `make migrate` | Apply database migrations |
| `make revision m="add projects"` | Generate a migration from model changes |
| `make seed` | Create the demo user and sample items |
| `make prod-up` | Build and start the production stack on http://localhost:8080 |

## How to add a new resource

This walks through adding `projects`, owned by a user. Copy the `items` files as you go; each step is a few lines.

1. **Model.** Create `backend/app/models/project.py`:

   ```python
   class Project(Base):
       __tablename__ = "projects"

       id: Mapped[int] = mapped_column(primary_key=True)
       name: Mapped[str] = mapped_column(String(100))
       owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
       created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
   ```

   Then add it to `backend/app/models/__init__.py` so Alembic and the tests can see it.

2. **Migration.** With the stack running:

   ```bash
   make revision m="create projects"
   make migrate
   ```

   Read the generated file in `backend/alembic/versions/` before committing it. Autogenerate is good but not perfect (renames show up as a drop plus an add, for example).

3. **Schemas.** Create `backend/app/schemas/project.py` with `ProjectCreate`, `ProjectUpdate`, and `ProjectRead` (with `from_attributes=True`), following `schemas/item.py`.

4. **Routes.** Create `backend/app/api/projects.py` with `router = APIRouter(prefix="/projects", tags=["projects"])`. Filter every query by `owner_id == user.id` and return 404 for anything else, like `get_owned_item` does. Register it in `backend/app/api/__init__.py`, and add a tag description to `TAGS` in `main.py`.

5. **Tests.** Add `backend/tests/test_projects.py`. Use the `client`, `auth_headers`, and `make_user` fixtures, and include an ownership test with two users. Run `make test`.

6. **Frontend.**
   - Add the `Project` types to `frontend/src/api/types.ts`.
   - Create `frontend/src/api/projects.ts` with functions that call `request()`.
   - Create `frontend/src/hooks/useProjects.ts` with TanStack Query hooks that invalidate `["projects"]` after changes.
   - Create `frontend/src/pages/ProjectsPage.tsx` and add a route inside `<RequireAuth />` in `App.tsx`.
   - Add a link to it in `components/Layout.tsx`.

## Why these choices

- **Sync SQLAlchemy over async.** Sync sessions are simpler to read, test, and debug, and FastAPI runs sync endpoints in a thread pool. Most CRUD apps are limited by the database, not the event loop. Switch to async if you have many slow, concurrent I/O calls per request.
- **OAuth2 password form for login.** It is what FastAPI's security tools and the Swagger "Authorize" button expect, so the docs work out of the box. The tradeoff is that login takes form fields (`username`, `password`) instead of JSON. The `username` field holds the email.
- **JWT access tokens only, no refresh tokens.** One short-lived token keeps the flow easy to follow. You cannot revoke a token before it expires, so keep the lifetime short or add refresh tokens and a deny list if you need logout everywhere.
- **Argon2.** The current recommendation for password hashing, with safe defaults in `argon2-cffi`.
- **Plain CSS with variables.** No build plugin and nothing to learn. Swap in Tailwind or a component library when your design needs it.
- **No form or UI library.** A 50-line `useForm` hook covers this app. Reach for React Hook Form and Zod once forms grow.
- **Uvicorn workers instead of Gunicorn.** Uvicorn's built-in `--workers` supervisor restarts crashed workers and saves a dependency. Gunicorn is still a fine choice if you need its extra tuning knobs.
- **Tests on real Postgres.** SQLite would be faster but behaves differently (types, constraints, case sensitivity). A separate `_test` database keeps your dev data safe.
- **pip and pyproject.toml.** Works everywhere without extra tools. If you prefer uv or Poetry, the dependency list moves over directly.

## Deployment

### Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=YOUR_TEMPLATE_ID)

> Placeholder button: publish this repo as a Railway template and replace `YOUR_TEMPLATE_ID`. Until then, follow the manual steps below.

1. Create a Railway project and add a **PostgreSQL** database.
2. Add a service from this repo named `backend`, with root directory `/backend`. Railway builds the Dockerfile. Set the health check path to `/health`.
3. Add a second service from this repo named `frontend`, with root directory `/frontend`, and generate a public domain for it.
4. Set the variables:

   **backend**

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `ENVIRONMENT` | `production` |
   | `SECRET_KEY` | output of `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
   | `CORS_ORIGINS` | `https://<your-frontend-domain>` |
   | `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` |
   | `PORT` | `8000` (fixed, so the frontend knows where to reach it) |

   **frontend**

   | Variable | Value |
   | --- | --- |
   | `BACKEND_URL` | `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8000` |

   nginx proxies `/api` to the backend over Railway's private network, so the browser only talks to one origin. If your Railway environment's private network is IPv6 only, change `--host 0.0.0.0` to `--host ::` in `backend/Dockerfile`.

Migrations run automatically every time the backend starts.

### Any Docker host

```bash
cp .env.example .env
# Edit .env: set ENVIRONMENT=production, a random SECRET_KEY, a strong POSTGRES_PASSWORD,
# and CORS_ORIGINS to your public URL.
docker compose -f docker-compose.prod.yml up --build -d
```

The app is served on port 8080. Put a TLS-terminating reverse proxy (Caddy, Traefik, or your cloud load balancer) in front of it. For a managed database, remove the `db` service and set `DATABASE_URL` on the backend instead.

The images also work on their own: build `backend/` and `frontend/` (the last stage, nginx, is the default) and give them the variables above.

## Security notes

- **Secrets.** `SECRET_KEY` signs every token. The development default is public, so the backend refuses to start with it when `ENVIRONMENT=production`. Never commit `.env`; it is in `.gitignore`.
- **Token storage.** The frontend keeps the access token in `localStorage`. This is simple and works across domains, but any script running on the page (for example through an XSS bug or a compromised npm package) can read it. The alternative is an `httpOnly`, `Secure`, `SameSite` cookie set by the API, which scripts cannot read, at the cost of CSRF protection and same-site deployment. For apps that handle sensitive data, prefer cookies. Either way, keep token lifetimes short.
- **CORS.** Only origins in `CORS_ORIGINS` may call the API from a browser. Credentials (cookies) are not allowed because the app does not use them. With the default setup the browser uses one origin (Vite or nginx proxies `/api`), so CORS only matters if you host the API on a different domain.
- **Before production, also consider:**
  - Rate limiting on `/api/auth/login` and `/api/auth/register` (at the proxy or with a library)
  - HTTPS everywhere, plus security headers (HSTS, Content-Security-Policy) at the proxy
  - Email verification and password reset if users sign themselves up
  - A strong database password, and backups for the database volume
  - Logging and error tracking (for example Sentry) with secrets scrubbed
  - Restricting who can reach `/docs` if your API is private

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), then open an issue or a pull request.

## License

[MIT](LICENSE)
