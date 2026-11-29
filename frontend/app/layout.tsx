import type { Metadata } from "next";
import Link from "next/link";
import StatusBar from "@/components/StatusBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Shop Deploy Demo",
  description:
    "A Next.js frontend that calls a NestJS API Gateway for users, products, and orders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container nav">
            <Link href="/" className="brand">
              Campus Shop
            </Link>
            <nav className="nav-links">
              <Link href="/products">Products</Link>
              <Link href="/users">Users</Link>
              <Link href="/orders">Orders</Link>
            </nav>
          </div>
        </header>
        <StatusBar />
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">CS425. Deploying microservices.</div>
        </footer>
      </body>
    </html>
  );
}
