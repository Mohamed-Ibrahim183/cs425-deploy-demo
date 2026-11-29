"use client";

// This is a Client Component, so fetch() runs in the BROWSER.
// That is why the gateway must enable CORS for the Vercel and Netlify origins.
// If we only fetched from a Server Component, CORS would not apply, and the
// lecture's CORS step would not show up in the browser.

import Link from "next/link";
import { getApiUrl } from "@/lib/api";

export default function HomePage() {
  return (
    <section>
      <p className="eyebrow">Service Oriented Computing</p>
      <h1>Campus Shop deploy demo</h1>
      <p className="lead">
        The browser talks only to the API Gateway at the public URL below. The
        gateway then forwards each request to the users, products, or orders
        service. This is the same Campus Shop split as the Week 7 lab, kept
        small so it is easy to deploy.
      </p>

      <div className="panel">
        <h2>Gateway URL</h2>
        <p className="meta">NEXT_PUBLIC_API_URL = {getApiUrl()}</p>
        <p className="meta">
          The browser cannot use a private Render hostname. It always needs
          this public URL.
        </p>
      </div>

      <div className="panel">
        <h2>How the services connect</h2>
        <pre className="diagram">{`Browser
   |
   |  NEXT_PUBLIC_API_URL
   v
frontend (Vercel or Netlify)
   |
   |  /api/users    /api/products    /api/orders
   v
gateway
   |                    |                    |
   | USERS_SERVICE_URL  | PRODUCTS_SERVICE_URL  | ORDERS_SERVICE_URL
   v                    v                    v
users-service     products-service     orders-service
                                       |
                                       |  checks user and product over HTTP
                                       |  then saves the order in memory
`}</pre>
      </div>

      <div className="tile-row">
        <Link href="/products" className="tile">
          <h2>Products</h2>
          <p>The product catalog from the products service.</p>
        </Link>
        <Link href="/users" className="tile">
          <h2>Users</h2>
          <p>Sara and Omar, from the users service.</p>
        </Link>
        <Link href="/orders" className="tile">
          <h2>Orders</h2>
          <p>Create an order. The orders service checks the user and the product first.</p>
        </Link>
      </div>
    </section>
  );
}
