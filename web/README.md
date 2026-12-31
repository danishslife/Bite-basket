# BiteBasket web (Next.js)

Run from the **repo root** (starts API + this app):

```bash
npm run dev
```

Or only the frontend:

```bash
cd web && npm run dev
```

Open **http://127.0.0.1:3000** (preferred on Windows) or http://localhost:3000.

Copy `.env.local.example` → `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.

## If the page “won’t load”

1. **Wait for Ready** — In the terminal you should see `[web] ✓ Ready` before the site responds. The **first** visit can take **30–60+ seconds** while Next compiles (this repo lives under OneDrive, which slows file I/O on Windows).
2. **Use 127.0.0.1** — If `localhost` spins forever, use http://127.0.0.1:3000 (IPv6 `::1` issues on some PCs).
3. **API must be up** — Root `npm run dev` also starts the server on port **5000**. Without it, the home page may show errors after load.
4. **Port in use** — Stop other `node` processes on 3000/5000 or change ports.
5. **Polling** — If hot reload breaks, set `WATCHPACK_POLLING=true` in `web/.env.local`.