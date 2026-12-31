# Legacy Vite client

This folder is the **previous** frontend (Vite + React Router).

**Active frontend:** [`../web`](../web) — Next.js 15 App Router + Tailwind CSS v4.

`npm run dev` at the repo root runs **server + web**, not this app. To run Vite only:

```bash
cd client && npm run dev
```

Production cutover: point Vercel **root directory** to `web/` and set `NEXT_PUBLIC_API_URL`.