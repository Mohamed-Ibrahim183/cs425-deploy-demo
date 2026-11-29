import { Controller, Get } from "@nestjs/common";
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
}
