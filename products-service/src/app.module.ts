import { Module } from "@nestjs/common";
import { ProductsModule } from "./products.module.js";

@Module({
  imports: [ProductsModule],
})
export class AppModule {}
