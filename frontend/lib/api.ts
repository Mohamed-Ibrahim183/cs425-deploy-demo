// The browser talks ONLY to the API Gateway.
// NEXT_PUBLIC_API_URL is the public gateway URL (localhost, or the Vercel or
// Render URL). Next.js inlines every NEXT_PUBLIC_ variable when you build,
// so a new value needs a new build.
//
// The gateway then calls users-service, products-service, and orders-service.
// The browser never talks to those three services directly.

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:10000").replace(
  /\/$/,
  "",
);

export type User = {
  id: number;
  name: string;
  email: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

export type Order = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
};

export type HealthStatus = {
  gateway: string;
  "users-service": string;
  "products-service": string;
  "orders-service": string;
};

export type CreateOrderInput = {
  userId: number;
  productId: number;
  quantity: number;
};

export function getApiUrl(): string {
  return API_URL;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data as { message?: string | string[] } | null)?.message;
    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : message || `${options?.method ?? "GET"} ${path} failed (${response.status})`,
    );
  }
  return data as T;
}

export async function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/health");
}

export async function getUsers(): Promise<User[]> {
  // /api/users is a gateway route. The gateway then calls the users service.
  return request<User[]>("/api/users");
}

export async function getUser(id: number): Promise<User> {
  return request<User>(`/api/users/${id}`);
}

export async function getProducts(): Promise<Product[]> {
  // /api/products is a gateway route. The gateway then calls the products service.
  return request<Product[]>("/api/products");
}

export async function getOrders(): Promise<Order[]> {
  // /api/orders is a gateway route. The gateway then calls the orders service.
  return request<Order[]>("/api/orders");
}

export async function getOrder(id: number): Promise<Order> {
  return request<Order>(`/api/orders/${id}`);
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  // POST /api/orders goes to the gateway. The gateway posts to orders-service,
  // which checks the user and the product (price and stock) before saving.
  return request<Order>("/api/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
