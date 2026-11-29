"use client";

import { useEffect, useState } from "react";
import { getUsers, type User } from "@/lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await getUsers();
        if (cancelled) return;
        setUsers(result);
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
      <p className="eyebrow">Users service</p>
      <h1>Users</h1>
      <p className="lead">
        This page calls GET /api/users on the gateway. The gateway forwards
        the request to the users service. The names match the Week 7 Campus
        Shop lab: Sara and Omar.
      </p>

      <div className="panel">
        <h2>All users</h2>
        {error && <p className="error">{error}</p>}
        {!error && !users && <p className="meta">Loading users...</p>}
        {users && (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
