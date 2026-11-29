import { Controller, Get, Param } from "@nestjs/common";
import { ProductsService } from "./products.service.js";

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get("health")
  health() {
    return { status: "up" };
  }

  // The gateway calls this path. The public path the frontend uses is
  // GET /api/products on the gateway, which forwards here.
  @Get("products")
  getAll() {
    return this.productsService.getAll();
  }

  // The orders service calls this path to load price and stock before
  // it saves an order.
  @Get("products/:id")
  getOne(@Param("id") id: string) {
    return this.productsService.getOne(Number(id));
  }
}
