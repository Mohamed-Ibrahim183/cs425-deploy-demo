import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

// Same Campus Shop users as the Week 7 lab (in memory, no database).
// Seed data comes from Week_7_Service_Communication/backend/users-service.

export type User = { id: number; name: string; email: string };

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    { id: 1, name: "Sara", email: "sara@example.com" },
    { id: 2, name: "Omar", email: "omar@example.com" },
  ];

  getAll() {
    return this.users;
  }

  getOne(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException("Invalid user ID");
    }
    const user = this.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user;
  }
}
