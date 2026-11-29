import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { GatewayService } from "./gateway.service.js";

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  // GET /health -> is this gateway up, and can it reach users, products, and orders?
  @Get("health")
  health() {
    return this.gatewayService.health();
  }

  // GET /api/users and GET /api/users/:id -> users-service (USERS_SERVICE_URL).
  @Get("api/users")
  getUsers() {
    return this.gatewayService.getUsers();
  }

  @Get("api/users/:id")
  getUser(@Param("id") id: string) {
    return this.gatewayService.getUser(id);
  }

  // GET /api/products -> products-service (PRODUCTS_SERVICE_URL).
  @Get("api/products")
  getProducts() {
    return this.gatewayService.getProducts();
  }

  // GET /api/orders, GET /api/orders/:id, POST /api/orders
  // -> orders-service (ORDERS_SERVICE_URL).
  @Get("api/orders")
  getOrders() {
    return this.gatewayService.getOrders();
  }

  @Get("api/orders/:id")
  getOrder(@Param("id") id: string) {
    return this.gatewayService.getOrder(id);
  }

  @Post("api/orders")
  createOrder(@Body() body: unknown) {
    return this.gatewayService.createOrder(body);
  }
}
