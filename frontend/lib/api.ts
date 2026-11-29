// The browser talks ONLY to the API Gateway.
// NEXT_PUBLIC_API_URL is the public gateway URL (localhost, or the Render onrender.com URL).
// Next.js inlines every NEXT_PUBLIC_ variable when you build, so a new value needs a new build.

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:10000").replace(
  /\/$/,
  "",
);

export type Product = {
  id: number;
  name: string;
  price: number;
};

export type HealthStatus = {
  gateway: string;
  "products-service": string;
};

export function getApiUrl(): string {
  return API_URL;
}

export async function getHealth(): Promise<HealthStatus> {
  const response = await fetch(`${API_URL}/health`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`GET /health failed (${response.status})`);
  }
  return response.json();
}

export async function getProducts(): Promise<Product[]> {
  // /api/products is a gateway route. The gateway then calls the products service.
  const response = await fetch(`${API_URL}/api/products`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`GET /api/products failed (${response.status})`);
  }
  return response.json();
}
