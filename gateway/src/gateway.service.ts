import {
  BadGatewayException,
  HttpException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";

@Injectable()
export class GatewayService {
  // PRODUCTS_SERVICE_URL, USERS_SERVICE_URL, and ORDERS_SERVICE_URL are:
  //   local:              http://localhost:10001, :10002, :10003
  //   Render free plan:   https://<service>-xxxx.onrender.com
  //                       (public URL; a free web service cannot receive private traffic)
  //   Render paid plan:   http://<internal-host>:10000
  //                       (private network, same region)
  private readonly productsUrl = normalizeServiceUrl(
    process.env.PRODUCTS_SERVICE_URL,
    "http://localhost:10001",
  );
  private readonly usersUrl = normalizeServiceUrl(
    process.env.USERS_SERVICE_URL,
    "http://localhost:10002",
  );
  private readonly ordersUrl = normalizeServiceUrl(
    process.env.ORDERS_SERVICE_URL,
    "http://localhost:10003",
  );

  async health() {
    const [users, products, orders] = await Promise.all([
      this.ping(this.usersUrl),
      this.ping(this.productsUrl),
      this.ping(this.ordersUrl),
    ]);
    return {
      gateway: "up",
      "users-service": users,
      "products-service": products,
      "orders-service": orders,
    };
  }

  getUsers() {
    return this.forward(`${this.usersUrl}/users`, "GET", "users-service is not running");
  }

  getUser(id: string) {
    return this.forward(
      `${this.usersUrl}/users/${encodeURIComponent(id)}`,
      "GET",
      "users-service is not running",
    );
  }

  getProducts() {
    return this.forward(`${this.productsUrl}/products`, "GET", "products-service is not running");
  }

  getOrders() {
    return this.forward(`${this.ordersUrl}/orders`, "GET", "orders-service is not running");
  }

  getOrder(id: string) {
    return this.forward(
      `${this.ordersUrl}/orders/${encodeURIComponent(id)}`,
      "GET",
      "orders-service is not running",
    );
  }

  createOrder(body: unknown) {
    return this.forward(
      `${this.ordersUrl}/orders`,
      "POST",
      "orders-service is not running",
      body,
    );
  }

  private async ping(baseUrl: string): Promise<"up" | "down"> {
    try {
      const response = await fetch(`${baseUrl}/health`, {
        signal: AbortSignal.timeout(5000),
      });
      return response.ok ? "up" : "down";
    } catch {
      return "down";
    }
  }

  // Forward the request to one backend service. If that service returns
  // 400 or 404, pass the same status and body back to the browser.
  private async forward(
    url: string,
    method: string,
    downMessage: string,
    body?: unknown,
  ) {
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException(downMessage);
    }

    let result: unknown = null;
    const text = await response.text();
    if (text) {
      try {
        result = JSON.parse(text);
      } catch {
        throw new BadGatewayException("Service returned an invalid response");
      }
    }
    if (!response.ok) {
      throw new HttpException((result ?? { message: downMessage }) as object, response.status);
    }
    return result;
  }
}

function normalizeServiceUrl(raw: string | undefined, fallback: string): string {
  const value = (raw ?? fallback).trim().replace(/\/$/, "");
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  // A paid Render Blueprint can pass property: hostport (host:port) with no scheme.
  return `http://${value}`;
}
