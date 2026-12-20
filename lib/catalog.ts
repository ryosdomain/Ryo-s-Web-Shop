import { products, type Product } from "@/data/products";
import { SITE } from "@/config/site";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: SITE.currency });
export const money = (n: number) => fmt.format(n);
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const categories = () => Array.from(new Set(products.map((p) => p.category)));
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= SITE.freeShippingOver ? 0 : SITE.shippingFee);

/** Same-category products first, then anything else, to always fill the row. */
export const related = (p: Product, n = 4) =>
  [...products.filter((x) => x.id !== p.id && x.category === p.category), ...products.filter((x) => x.id !== p.id && x.category !== p.category)].slice(0, n);
