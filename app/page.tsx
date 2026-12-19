import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Mart from "@/components/Mart";
import Footer from "@/components/Footer";
import ProductModal from "@/components/ProductModal";
import CartDrawer from "@/components/CartDrawer";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Intro />
        <Mart />
      </main>
      <Footer />
      <ProductModal />
      <CartDrawer />
    </>
  );
}
