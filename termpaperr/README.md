# Termpaperr (frontend)

React 19 + TypeScript + Vite. Книжкові клуби — каталог, записи, адмін-панель.

## Setup

```bash
cp .env.example .env
# VITE_API_URL=http://localhost:3000
npm install
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` / `npm start` | Dev server on [http://localhost:3001](http://localhost:3001) (API proxy → `:3000`) |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm test` | Vitest (single run) |
| `npm run test:watch` | Vitest watch mode |
| `npm run typecheck` | `tsc` only |
| `npm run preview` | Preview production build |

## Environment

- `VITE_API_URL` — backend base URL (e.g. `http://localhost:3000`). Empty string uses relative paths + Vite dev proxy.

## Routes

| Path | Page |
|------|------|
| `/` | Каталог книг |
| `/my-registrations` | Мої записи (потрібен вхід) |
| `/admin` | Editing (роль `admin`) |

Модалки книги та запису лишаються на каталозі без окремих URL.

## Backend

Run `termpaperr-backend` on port 3000 when developing locally.

## Deploy (SPA)

Static hosting must serve `index.html` for unknown paths (Vite `preview` does this automatically).
