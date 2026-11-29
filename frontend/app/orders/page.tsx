"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createOrder,
  getOrders,
  getProducts,
  getUsers,
  type Order,
  type Product,
  type User,
} from "@/lib/api";

export default function OrdersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [userId, setUserId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [usersResult, productsResult, ordersResult] = await Promise.all([
        getUsers(),
        getProducts(),
        getOrders(),
      ]);
      setUsers(usersResult);
      setProducts(productsResult);
      setOrders(ordersResult);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await createOrder({
        userId: Number(userId),
        productId: Number(productId),
        quantity: Number(quantity),
      });
      setQuantity("1");
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function userLabel(id: number) {
    return users.find((user) => user.id === id)?.name ?? `#${id}`;
  }

  function productLabel(id: number) {
    return products.find((product) => product.id === id)?.name ?? `#${id}`;
  }

  return (
    <section>
      <p className="eyebrow">Orders service</p>
      <h1>Orders</h1>
      <p className="lead">
        The form posts to POST /api/orders on the gateway. The orders service
        then checks that the user exists and that the product has enough stock.
        It does not deduct stock, which matches the Week 7 lab when the Redis
        broker is not running.
      </p>

      <div className="two-column">
        <div className="panel">
          <h2>Create order</h2>
          <form onSubmit={onSubmit} className="form-grid">
            <label>
              User
              <select
                required
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
              >
                <option value="">Select user</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} (#{user.id})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Product
              <select
                required
                value={productId}
                onChange={(event) => setProductId(event.target.value)}
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} · ${product.price} · stock {product.stock}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                required
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <button disabled={busy || users.length === 0 || products.length === 0}>
              {busy ? "Saving..." : "Create order"}
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>All orders</h2>
            <button type="button" className="secondary" onClick={() => void load()}>
              Refresh
            </button>
          </div>
          {error && <p className="error">{error}</p>}
          {!error && !orders && <p className="meta">Loading orders...</p>}
          {orders && orders.length === 0 && <p className="meta">No orders yet.</p>}
          {orders && orders.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{userLabel(order.userId)}</td>
                    <td>{productLabel(order.productId)}</td>
                    <td>{order.quantity}</td>
                    <td>${order.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
