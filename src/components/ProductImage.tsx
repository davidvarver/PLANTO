import type { ProductDTO } from "@/lib/types";
import { ProductThumb } from "./ProductThumb";

/**
 * Muestra la foto real del producto si existe; de lo contrario usa
 * el ícono paramétrico (por ejemplo, productos nuevos dados de alta
 * por vendedores sin foto).
 */
export function ProductImage({
  product,
  className = "",
  sizes,
}: {
  product: Pick<ProductDTO, "imageUrl" | "category" | "color" | "name">;
  className?: string;
  sizes?: string;
}) {
  if (product.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.imageUrl}
        alt={product.name}
        sizes={sizes}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <ProductThumb product={product} className={`h-full w-full ${className}`} />
  );
}
