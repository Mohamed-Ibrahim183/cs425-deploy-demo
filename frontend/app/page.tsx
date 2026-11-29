"use client";

// This is a Client Component, so fetch() runs in the BROWSER.
// That is why the gateway must enable CORS for the Vercel and Netlify origins.
// If we only fetched from a Server Component, CORS would not apply, and the
// lecture's CORS step would not show up in the browser.

import { useEffect, useState } from "react";
import {
  getApiUrl,
  getHealth,
  getProducts,
  type HealthStatus,
  type Product,
} from "@/lib/api";

export default function HomePage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [healthResult, productsResult] = await Promise.all([
          getHealth(),
          getProducts(),
        ]);
        if (cancelled) return;
        setHealth(healthResult);
        setProducts(productsResult);
      } catch {
        if (cancelled) return;
        setError(
          "Cannot reach the API Gateway. Is it running? Check NEXT_PUBLIC_API_URL, and check FRONTEND_ORIGIN on the gateway if you see a CORS error in the console.",
        );
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <p className="eyebrow">Service Oriented Computing</p>
      <h1>Product catalog</h1>
      <p className="lead">
        This page calls the API Gateway at the public URL below. The gateway
        then forwards the products request to the products service.
      </p>

      <div className="panel">
        <h2>Gateway URL</h2>
        <p className="meta">
          NEXT_PUBLIC_API_URL = {getApiUrl()}
        </p>
        <p className="meta">
          The browser cannot use a private Render hostname. It always needs
          this public URL.
        </p>
      </div>

      <div className="panel">
        <h2>Health</h2>
        {error && <p className="error">{error}</p>}
        {!error && !health && <p className="meta">Loading health status...</p>}
        {health && (
          <div className="status-row">
            <span className={health.gateway === "up" ? "badge up" : "badge down"}>
              gateway: {health.gateway}
            </span>
            <span
              className={
                health["products-service"] === "up" ? "badge up" : "badge down"
              }
            >
              products-service: {health["products-service"]}
            </span>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Products</h2>
        {error && <p className="error">{error}</p>}
        {!error && !products && <p className="meta">Loading products...</p>}
        {products && (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>${product.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
