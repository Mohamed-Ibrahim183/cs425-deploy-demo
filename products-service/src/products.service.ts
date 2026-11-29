import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

// A fixed list in memory. There is no database in this demo, so the service
// stays simple to deploy. Stock is included so the orders service can check
// it the same way the Week 7 Campus Shop lab does.

export type Product = { id: number; name: string; price: number; stock: number };

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    { id: 1, name: "USB-C Hub", price: 25, stock: 15 },
    { id: 2, name: "Wireless Mouse", price: 18, stock: 20 },
    { id: 3, name: "Mechanical Keyboard", price: 70, stock: 10 },
    { id: 4, name: "Laptop Stand", price: 32, stock: 12 },
    { id: 5, name: "Webcam", price: 45, stock: 8 },
  ];

  getAll() {
    return this.products;
  }

  getOne(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException("Invalid product ID");
    }
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    return product;
  }
}
