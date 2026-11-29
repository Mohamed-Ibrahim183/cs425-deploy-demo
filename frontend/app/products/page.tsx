"use client";

import { useEffect, useState } from "react";
import { getProducts, type Product } from "@/lib/api";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await getProducts();
        if (cancelled) return;
        setProducts(result);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError((err as Error).message);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <p className="eyebrow">Products service</p>
      <h1>Products</h1>
      <p className="lead">
        This page calls GET /api/products on the gateway. The gateway forwards
        the request to the products service.
      </p>

      <div className="panel">
        <h2>Catalog</h2>
        {error && <p className="error">{error}</p>}
        {!error && !products && <p className="meta">Loading products...</p>}
        {products && (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>${product.price}</td>
                  <td>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
