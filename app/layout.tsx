import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductModal from "@/components/ProductModal";
import CartDrawer from "@/components/CartDrawer";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: SITE.name,
  description: "A bright, glassy online shop with a walkable 3D mart.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
        <StoreProvider>
          <Header />
          {children}
          <Footer />
          <ProductModal />
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
