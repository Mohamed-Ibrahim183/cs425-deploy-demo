import "reflect-metadata";
import { existsSync } from "node:fs";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

// Locally, values come from the .env file in this folder.
// On Render, the same names are set in the dashboard or in render.yaml, and
// there is no .env file inside the container.
if (existsSync(".env")) {
  process.loadEnvFile();
}

function corsOrigins(): string[] {
  // FRONTEND_ORIGIN can list more than one frontend, separated by commas:
  // http://localhost:3000,https://your-app.vercel.app,https://your-app.netlify.app
  const raw = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Only the gateway needs CORS, because only the gateway is called by the browser.
  // The products service is called by this gateway, never by the browser.
  app.enableCors({ origin: corsOrigins() });

  // Docker and Render send traffic to 0.0.0.0, not to 127.0.0.1.
  // If you listen only on localhost, the app works on your laptop and fails in the container.
  const port = Number(process.env.PORT) || 10000;
  await app.listen(port, "0.0.0.0");
  console.log(`API Gateway listening on 0.0.0.0:${port}`);
}

bootstrap();
