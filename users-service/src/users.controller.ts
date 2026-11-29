import { Controller, Get, Param } from "@nestjs/common";
import { UsersService } from "./users.service.js";

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("health")
  health() {
    return { status: "up" };
  }

  // The gateway calls this path. The public path the frontend uses is
  // GET /api/users on the gateway, which forwards here.
  @Get("users")
  getAll() {
    return this.usersService.getAll();
  }

  // The orders service also calls this path to check that a user exists
  // before it saves an order.
  @Get("users/:id")
  getOne(@Param("id") id: string) {
    return this.usersService.getOne(Number(id));
  }
}
