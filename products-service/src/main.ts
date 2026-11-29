import "reflect-metadata";
import { existsSync } from "node:fs";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

// Locally, PORT comes from the .env file in this folder.
// On Render, PORT is set to 10000 in render.yaml, and there is no .env file
// inside the container.
if (existsSync(".env")) {
  process.loadEnvFile();
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // No CORS here. The browser never calls this service. Only the gateway does.
  // On the free Render plan the gateway uses this service's public URL.
  // On a paid plan the gateway can use the private-network hostname instead.
  const port = Number(process.env.PORT) || 10000;
  await app.listen(port, "0.0.0.0");
  console.log(`Products service listening on 0.0.0.0:${port}`);
}

bootstrap();
