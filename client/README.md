# NexLern client

React 19, Vite and Tailwind CSS 4. Needs Node.js 20.19+ or 22.12+.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` | Production build in `dist/` |
| `npm run lint` | ESLint |

In development, `/api` and `/uploads` are proxied to `http://localhost:5000`. Set `API_PROXY_TARGET` to proxy to
another server. A client hosted separately from the API needs `VITE_API_URL`, see `.env.example`.
