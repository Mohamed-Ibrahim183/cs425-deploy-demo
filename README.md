# Deploy Demo: Next.js frontend + NestJS gateway + Campus Shop services

A small microservices app for the CS425 deployment lecture. It follows the
Week 7 Campus Shop split: a users service, a products service, an orders
service, and an API Gateway. Students who already know a few Docker commands
can run it on a laptop, then deploy:

- the Next.js frontend to **Vercel** or **Netlify** (same code, no platform-specific app files except `netlify.toml`)
- the NestJS API Gateway and the three backend services to **Vercel** (serverless) or to **Render** as Docker web services

There is no database. Users, products, and orders are kept in memory. Orders
call users and products over HTTP before they are saved, the same way the
Week 7 lab does.

```text
Browser
   |
   |  NEXT_PUBLIC_API_URL  (the PUBLIC gateway URL)
   v
frontend (Next.js)     Vercel or Netlify
   |
   |  GET /health
   |  GET /api/users, GET /api/users/:id
   |  GET /api/products
   |  GET /api/orders, GET /api/orders/:id, POST /api/orders
   |  (CORS: FRONTEND_ORIGIN)
   v
gateway                Vercel or Render  (0.0.0.0:PORT, default 10000)
   |
   |  USERS_SERVICE_URL          PRODUCTS_SERVICE_URL         ORDERS_SERVICE_URL
   v                             v                            v
users-service                products-service             orders-service
GET /health                  GET /health                  GET /health
GET /users                   GET /products                GET /orders
GET /users/:id               GET /products/:id            GET /orders/:id
                                                          POST /orders
                                                          (calls users and products first)
```

The frontend never talks to the users, products, or orders services directly.
The browser only knows the gateway.

Deploy the backends in this order: users-service, products-service,
orders-service, gateway, then the frontends. Orders needs the users and
products URLs. The gateway needs all three, plus the frontend origins for CORS.

## How the URLs connect

| Variable | Where it is set | What it holds |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` locally; Vercel or Netlify env vars when you deploy | The **public** URL of the gateway. The prefix `NEXT_PUBLIC_` puts the value into the browser bundle. It is baked in at **build** time, so change it, then rebuild or redeploy. |
| `USERS_SERVICE_URL` | `gateway/.env` and `orders-service/.env` locally; Vercel or Render env vars (or this Blueprint) | Where the gateway and the orders service find the users service. Locally: `http://localhost:10002`. |
| `PRODUCTS_SERVICE_URL` | `gateway/.env` and `orders-service/.env` locally; Vercel or Render env vars (or this Blueprint) | Where the gateway and the orders service find the products service. Locally: `http://localhost:10001`. |
| `ORDERS_SERVICE_URL` | `gateway/.env` locally; Vercel or Render env vars (or this Blueprint) | Where the gateway finds the orders service. Locally: `http://localhost:10003`. |
| `FRONTEND_ORIGIN` | `gateway/.env` locally; Vercel or Render env vars | A comma-separated list of frontend origins allowed by CORS, for example `http://localhost:3000,https://your-app.vercel.app,https://your-app.netlify.app`. |
| `PORT` | each NestJS `.env` locally; set to `10000` on Render | The port the process listens on. On Render, always listen on `0.0.0.0` and `process.env.PORT`. Vercel sets its own port. |

### Env vars per service

**users-service**

| Variable | Local | Vercel | Render |
| --- | --- | --- | --- |
| `PORT` | `10002` | set by Vercel | `10000` (in `render.yaml`) |

**products-service**

| Variable | Local | Vercel | Render |
| --- | --- | --- | --- |
| `PORT` | `10001` | set by Vercel | `10000` (in `render.yaml`) |

**orders-service**

| Variable | Local | Vercel | Render |
| --- | --- | --- | --- |
| `PORT` | `10003` | set by Vercel | `10000` (in `render.yaml`) |
| `USERS_SERVICE_URL` | `http://localhost:10002` | public users-service URL, for example `https://cs425-users-service.vercel.app` | public `onrender.com` URL, or a private host on a paid plan |
| `PRODUCTS_SERVICE_URL` | `http://localhost:10001` | public products-service URL | public `onrender.com` URL, or a private host on a paid plan |

**gateway**

| Variable | Local | Vercel | Render |
| --- | --- | --- | --- |
| `PORT` | `10000` | set by Vercel | `10000` (in `render.yaml`) |
| `USERS_SERVICE_URL` | `http://localhost:10002` | public users-service URL | public `onrender.com` URL, or a private host on a paid plan |
| `PRODUCTS_SERVICE_URL` | `http://localhost:10001` | public products-service URL | public `onrender.com` URL, or a private host on a paid plan |
| `ORDERS_SERVICE_URL` | `http://localhost:10003` | public orders-service URL | public `onrender.com` URL, or a private host on a paid plan |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | comma-separated Vercel and Netlify frontend origins | same, set after the frontends are live |

**frontend**

| Variable | Local | Vercel / Netlify |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:10000` | the **public** gateway URL, for example `https://cs425-gateway.vercel.app` |

### Why the frontend uses the public gateway URL

The Next.js app runs in the visitor's browser (on Vercel or Netlify, or on localhost:3000). A browser cannot reach Render's private network. It must call a public `https://....` URL.

### Why the gateway can use a private URL (paid Render) or a public URL (free)

The gateway and the backend services can all run on Render. On a **paid** plan you can make users, products, and orders private. The gateway (and orders) then call them at an internal hostname, and that traffic never goes over the public internet.

On the **free** plan this does not work as a receiver. Free web services can *send* private-network requests, but they cannot *receive* them. So the services stay public, and callers use the public `onrender.com` URL. The same env vars hold either kind of URL. You do not change the code.

On **Vercel**, every service is public. Use each project's `https://....vercel.app` URL in the env vars above.

## Run locally

You need **Node.js 22** or later. Open five terminals, in this order: users, products, orders, gateway, frontend.

```bash
# First time only: copy the example env files
cp users-service/.env.example users-service/.env
cp products-service/.env.example products-service/.env
cp orders-service/.env.example orders-service/.env
cp gateway/.env.example gateway/.env
cp frontend/.env.example frontend/.env.local

# Terminal 1
cd users-service
npm install
npm run start:dev

# Terminal 2
cd products-service
npm install
npm run start:dev

# Terminal 3
cd orders-service
npm install
npm run start:dev

# Terminal 4
cd gateway
npm install
npm run start:dev

# Terminal 5
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. You should see a health status for all four
backends, plus pages for products, users, and orders.

Quick checks without the frontend:

```bash
curl http://localhost:10002/health
curl http://localhost:10002/users
curl http://localhost:10001/health
curl http://localhost:10001/products
curl http://localhost:10003/health
curl http://localhost:10000/health
curl http://localhost:10000/api/users
curl http://localhost:10000/api/products
curl http://localhost:10000/api/orders
curl -X POST http://localhost:10000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"productId":2,"quantity":1}'
```

| App | Local URL |
| --- | --- |
| users-service | `http://localhost:10002` |
| products-service | `http://localhost:10001` |
| orders-service | `http://localhost:10003` |
| gateway | `http://localhost:10000` |
| frontend | `http://localhost:3000` |

## Deploy

You need a Git host (GitHub, GitLab, or Bitbucket) that Vercel, Netlify, and Render can access.

Deploy in this order: **users-service**, **products-service**, **orders-service**,
**gateway**, then the **frontends**. After the frontends are live, add both
origins to `FRONTEND_ORIGIN` on the gateway and redeploy the gateway.

On **Vercel**, create one project per NestJS folder (`users-service`,
`products-service`, `orders-service`, `gateway`) and one project for
`frontend`. Set the root directory to that folder. Add the env vars from
the tables above. NestJS 12 needs native ESM (already set in this repo)
and Node 24.x (`engines` in each service `package.json`).

On **Render**, use the Blueprint in `render.yaml`, or create four Docker
web services by hand. Render may ask for a payment card even on the free
plan. The exact clicks are in **Steps.txt**.

## Project layout

```text
deploy_demo/
├── README.md
├── Steps.txt
├── render.yaml              Render Blueprint for the four Docker services
├── netlify.toml             Netlify build for the Next.js frontend
├── frontend/                Next.js (App Router), Vercel or Netlify
├── gateway/                 NestJS API Gateway
├── users-service/           NestJS users API (Sara and Omar)
├── products-service/        NestJS products API
└── orders-service/          NestJS orders API (calls users and products)
```

See **Steps.txt** for the student walkthrough.
