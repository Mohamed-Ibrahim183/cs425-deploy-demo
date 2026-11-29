import { Controller, Get } from "@nestjs/common";
import { GatewayService } from "./gateway.service.js";

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  // GET /health -> is this gateway up, and can it reach the products service?
  @Get("health")
  health() {
    return this.gatewayService.health();
  }

  // GET /api/products -> forward to the products service (PRODUCTS_SERVICE_URL).
  @Get("api/products")
  getProducts() {
    return this.gatewayService.getProducts();
  }
}
