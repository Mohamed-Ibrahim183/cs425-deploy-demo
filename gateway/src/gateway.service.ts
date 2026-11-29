import { Injectable, ServiceUnavailableException } from "@nestjs/common";

@Injectable()
export class GatewayService {
  // PRODUCTS_SERVICE_URL is:
  //   local:              http://localhost:10001
  //   Render free plan:   https://products-service-xxxx.onrender.com
  //                       (public URL; a free web service cannot receive private traffic)
  //   Render paid plan:   http://<internal-host>:10000  or just  <internal-host>:10000
  //                       (private network, same region)
  private readonly productsUrl = normalizeServiceUrl(
    process.env.PRODUCTS_SERVICE_URL,
    "http://localhost:10001",
  );

  async health() {
    let products = "down";
    try {
      const response = await fetch(`${this.productsUrl}/health`);
      if (response.ok) {
        products = "up";
      }
    } catch {
      products = "down";
    }
    return { gateway: "up", "products-service": products };
  }

  async getProducts() {
    try {
      const response = await fetch(`${this.productsUrl}/products`);
      if (!response.ok) {
        throw new ServiceUnavailableException("products-service returned an error");
      }
      return await response.json();
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }
      throw new ServiceUnavailableException("products-service is not running");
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
