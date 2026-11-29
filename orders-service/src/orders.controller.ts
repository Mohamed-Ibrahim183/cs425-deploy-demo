import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { OrdersService } from "./orders.service.js";

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get("health")
  health() {
    return { status: "up" };
  }

  // The gateway calls these paths. The public paths the frontend uses are
  // /api/orders on the gateway, which forward here.
  @Get("orders")
  getAll() {
    return this.ordersService.getAll();
  }

  @Get("orders/:id")
  getOne(@Param("id") id: string) {
    return this.ordersService.getOne(Number(id));
  }

  @Post("orders")
  create(@Body() body: { userId?: unknown; productId?: unknown; quantity?: unknown }) {
    return this.ordersService.create(body);
  }
}
