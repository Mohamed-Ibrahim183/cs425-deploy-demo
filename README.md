# Deploy Demo: Next.js frontend + NestJS gateway + products service

A small microservices app for the CS425 deployment lecture. Students who already know a few Docker commands can run it on a laptop, then deploy:

- the Next.js frontend to **Vercel** or **Netlify** (same code, no platform-specific app files except `netlify.toml`)
- the NestJS API Gateway and the products service to **Render** as Docker web services

There is no database. The products list is a fixed array in memory.

```text
Browser
   |
   |  NEXT_PUBLIC_API_URL  (the PUBLIC gateway URL)
   v
frontend (Next.js)     Vercel or Netlify
   |
   |  GET /health
   |  GET /api/products     (CORS: FRONTEND_ORIGIN)
   v
gateway                Render  (0.0.0.0:PORT, default 10000)
   |
   |  PRODUCTS_SERVICE_URL
   |    free plan:  https://products-service-xxxx.onrender.com
   |    paid plan:  http://<private-host>:10000
   v
products-service       Render  (0.0.0.0:PORT, default 10000)
   GET /health
   GET /products
```

The frontend never talks to the products service directly. The browser only knows the gateway.

## How the URLs connect

| Variable | Where it is set | What it holds |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` locally; Vercel or Netlify env vars when you deploy | The **public** URL of the gateway. The prefix `NEXT_PUBLIC_` puts the value into the browser bundle. It is baked in at **build** time, so change it, then rebuild or redeploy. |
| `PRODUCTS_SERVICE_URL` | `gateway/.env` locally; Render env vars (or this Blueprint) | Where the gateway finds the products service. Locally: `http://localhost:10001`. On Render's free plan: the service's public `https://....onrender.com` URL. On a paid private service: `http://<internal-host>:10000`. |
| `FRONTEND_ORIGIN` | `gateway/.env` locally; Render env vars | A comma-separated list of frontend origins allowed by CORS, for example `http://localhost:3000,https://your-app.vercel.app,https://your-app.netlify.app`. |
| `PORT` | each NestJS `.env` locally; set to `10000` on Render | The port the process listens on. On Render, always listen on `0.0.0.0` and `process.env.PORT`. |

### Why the frontend uses the public gateway URL

The Next.js app runs in the visitor's browser (on Vercel or Netlify, or on localhost:3000). A browser cannot reach Render's private network. It must call a public `https://....onrender.com` URL.

### Why the gateway can use a private URL (paid) or a public URL (free)

The gateway and the products service both run on Render. On a **paid** plan you can make the products service private. The gateway then calls it at an internal hostname, and that traffic never goes over the public internet.

On the **free** plan this does not work as a receiver. Free web services can *send* private-network requests, but they cannot *receive* them. So both services stay public, and the gateway calls the products service at its public `onrender.com` URL. The same env var, `PRODUCTS_SERVICE_URL`, holds either kind of URL. You do not change the code.

## Run locally

You need **Node.js 22** or later. Open three terminals, in this order:

```bash
# First time only: copy the example env files
cp products-service/.env.example products-service/.env
cp gateway/.env.example gateway/.env
cp frontend/.env.example frontend/.env.local

# Terminal 1
cd products-service
npm install
npm run start:dev

# Terminal 2
cd gateway
npm install
npm run start:dev

# Terminal 3
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. You should see a health status and a products list.

Quick checks without the frontend:

```bash
curl http://localhost:10001/health
curl http://localhost:10001/products
curl http://localhost:10000/health
curl http://localhost:10000/api/products
```

| App | Local URL |
| --- | --- |
| products-service | `http://localhost:10001` |
| gateway | `http://localhost:10000` |
| frontend | `http://localhost:3000` |

## Deploy

You need a Git host (GitHub, GitLab, or Bitbucket) that Vercel, Netlify, and Render can access. This project is only a local Git repo until you add a remote and push it yourself.

Render accepts either a **Git repo URL** (it builds the Dockerfiles) or a **pre-built image** from a registry. The Blueprint in `render.yaml` uses the Git + Dockerfile path. Deploy the two Render services first, then the frontend, then go back to Render and paste the frontend origins into `FRONTEND_ORIGIN`.

The exact clicks are in **Steps.txt**.

## Project layout

```text
deploy_demo/
├── README.md
├── Steps.txt
├── render.yaml              Render Blueprint for the two Docker services
├── frontend/                Next.js (App Router), Vercel or Netlify
├── gateway/                 NestJS API Gateway, Docker on Render
└── products-service/        NestJS products API, Docker on Render
```

See **Steps.txt** for the student walkthrough.
