# Bank Payments Portal

Tech stack: Next.js 14 (App Router), TypeScript, TailwindCSS, shadcn-style UI, TanStack Query, RHF + Zod, React Hot Toast, react-use-websocket, Recharts.

## Getting Started

1. Install dependencies:

```bash
pnpm i # or npm i or yarn
```

2. Start dev (Next.js + mock WS server):

```bash
pnpm dev
```

3. Open the app:

- Client payment page at `/`
- Admin dashboard at `/admin`

Environment variables (optional):

```
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8888
NEXT_PUBLIC_WS_BASE_URL=ws://127.0.0.1:8888
```

Notes:
- Mock REST APIs are implemented in `src/app/api/*`.
- Mock WebSocket server runs at `ws://127.0.0.1:8888` via `server/ws-server.ts`.
- Replace mocks with your real services when ready.
