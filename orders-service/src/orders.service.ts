import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";

// Same Campus Shop order shape as the Week 7 lab:
// { id, userId, productId, quantity, totalPrice }.
// There is no database. New orders are kept in memory for this process.

export type Order = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
};

type Product = { id: number; name: string; price: number; stock: number };
type User = { id: number; name: string; email: string };

@Injectable()
export class OrdersService {
  // USERS_SERVICE_URL and PRODUCTS_SERVICE_URL are:
  //   local:              http://localhost:10002 and http://localhost:10001
  //   Render free plan:   https://users-service-xxxx.onrender.com
  //                       (public URL; a free web service cannot receive private traffic)
  //   Render paid plan:   http://<internal-host>:10000
  //                       (private network, same region)
  // The orders service never opens the users or products data stores.
  // It asks those services over HTTP, just like the Week 7 lab, then saves
  // only the order. Stock is checked but not deducted (same as the lab
  // when the Redis broker is not running).
  private readonly usersUrl = normalizeServiceUrl(
    process.env.USERS_SERVICE_URL,
    "http://localhost:10002",
  );
  private readonly productsUrl = normalizeServiceUrl(
    process.env.PRODUCTS_SERVICE_URL,
    "http://localhost:10001",
  );

  private readonly orders: Order[] = [];
  private nextId = 1;

  getAll() {
    return this.orders;
  }

  getOne(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException("Invalid order ID");
    }
    const order = this.orders.find((item) => item.id === id);
    if (!order) {
      throw new NotFoundException("Order not found");
    }
    return order;
  }

  async create(dto: { userId?: unknown; productId?: unknown; quantity?: unknown }) {
    const userId = dto?.userId;
    const productId = dto?.productId;
    const quantity = dto?.quantity;
    if (
      !Number.isInteger(userId) ||
      (userId as number) < 1 ||
      !Number.isInteger(productId) ||
      (productId as number) < 1 ||
      !Number.isInteger(quantity) ||
      (quantity as number) < 1
    ) {
      throw new BadRequestException(
        "userId, productId, and quantity must be positive integers",
      );
    }

    await this.getFromService<User>(
      this.usersUrl,
      `/users/${userId}`,
      "User",
    );
    const product = await this.getFromService<Product>(
      this.productsUrl,
      `/products/${productId}`,
      "Product",
    );
    if (product.stock < (quantity as number)) {
      throw new BadRequestException("Not enough stock");
    }

    const totalPrice =
      Math.round(product.price * (quantity as number) * 100) / 100;
    const order: Order = {
      id: this.nextId,
      userId: userId as number,
      productId: productId as number,
      quantity: quantity as number,
      totalPrice,
    };
    this.nextId += 1;
    this.orders.push(order);
    return order;
  }

  private async getFromService<T>(
    baseUrl: string,
    path: string,
    label: string,
  ): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException(`${label} service is unavailable`);
    }
    if (response.status === 404) {
      throw new BadRequestException(`${label} does not exist`);
    }
    if (response.status === 400) {
      throw new BadRequestException(`${label} does not exist`);
    }
    if (!response.ok) {
      throw new ServiceUnavailableException(`${label} service returned an error`);
    }
    try {
      return (await response.json()) as T;
    } catch {
      throw new ServiceUnavailableException(`${label} service returned invalid JSON`);
    }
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
