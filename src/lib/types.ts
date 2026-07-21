export type Category =
  | "sofa"
  | "cama"
  | "mesa"
  | "silla"
  | "lampara"
  | "estante"
  | "decoracion";

export type Style = "moderno" | "clasico" | "minimalista" | "industrial";

export interface ProductDTO {
  id: string;
  name: string;
  description: string;
  category: string;
  style: string;
  price: number;
  stock: number;
  color: string;
  width: number;
  depth: number;
  height: number;
  imageUrl: string;
  sellerId: string;
  sellerName: string;
}

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "sofa", label: "Sofás" },
  { value: "cama", label: "Camas" },
  { value: "mesa", label: "Mesas" },
  { value: "silla", label: "Sillas" },
  { value: "lampara", label: "Lámparas" },
  { value: "estante", label: "Estantes" },
  { value: "decoracion", label: "Decoración" },
];

export const STYLES: { value: Style; label: string }[] = [
  { value: "moderno", label: "Moderno" },
  { value: "clasico", label: "Clásico" },
  { value: "minimalista", label: "Minimalista" },
  { value: "industrial", label: "Industrial" },
];

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export function styleLabel(value: string): string {
  return STYLES.find((s) => s.value === value)?.label ?? value;
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(n);
}
