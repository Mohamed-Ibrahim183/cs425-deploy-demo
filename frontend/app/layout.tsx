import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deploy Demo",
  description:
    "A Next.js frontend that calls a NestJS API Gateway deployed on Render.",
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
            <span className="brand">Deploy Demo</span>
            <span className="hint">Frontend on Vercel or Netlify</span>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">CS425. Deploying microservices.</div>
        </footer>
      </body>
    </html>
  );
}
