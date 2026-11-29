import { Injectable } from "@nestjs/common";

// A fixed list in memory. There is no database in this demo, so the service
// stays simple to deploy.

@Injectable()
export class ProductsService {
  private readonly products = [
    { id: 1, name: "USB-C Hub", price: 25 },
    { id: 2, name: "Wireless Mouse", price: 18 },
    { id: 3, name: "Mechanical Keyboard", price: 70 },
    { id: 4, name: "Laptop Stand", price: 32 },
    { id: 5, name: "Webcam", price: 45 },
  ];

  getAll() {
    return this.products;
  }
}
