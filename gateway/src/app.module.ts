import { Module } from "@nestjs/common";
import { GatewayModule } from "./gateway.module.js";

@Module({
  imports: [GatewayModule],
})
export class AppModule {}
