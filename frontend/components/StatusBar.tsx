"use client";

import { useEffect, useState } from "react";
import { getHealth, type HealthStatus } from "@/lib/api";

const SERVICES: { key: keyof HealthStatus; label: string }[] = [
  { key: "gateway", label: "gateway" },
  { key: "users-service", label: "users-service" },
  { key: "products-service", label: "products-service" },
  { key: "orders-service", label: "orders-service" },
];

export default function StatusBar() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await getHealth();
        if (cancelled) return;
        setHealth(result);
        setError(null);
      } catch {
        if (cancelled) return;
        setHealth(null);
        setError("Cannot reach the API Gateway.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="status-bar">
      <div className="container status-row">
        {error && <p className="status-error">{error}</p>}
        {!error && !health && <p className="meta">Checking services...</p>}
        {health &&
          SERVICES.map((service) => {
            const value = health[service.key];
            return (
              <span
                key={service.key}
                className={value === "up" ? "badge up" : "badge down"}
              >
                {service.label}: {value}
              </span>
            );
          })}
      </div>
    </div>
  );
}
