import type { ProductDTO } from "@/lib/types";

// Ícono 2D esquemático por categoría, usando el color del producto.
export function ProductThumb({
  product,
  className = "",
}: {
  product: Pick<ProductDTO, "category" | "color">;
  className?: string;
}) {
  const c = product.color || "#b0a08f";
  const dark = "#3f3a34";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-stone-100 to-stone-200 ${className}`}
    >
      <svg viewBox="0 0 100 100" className="h-2/3 w-2/3">
        {product.category === "sofa" && (
          <>
            <rect x="12" y="45" width="76" height="30" rx="6" fill={c} />
            <rect x="8" y="38" width="16" height="34" rx="6" fill={c} />
            <rect x="76" y="38" width="16" height="34" rx="6" fill={c} />
            <rect x="20" y="35" width="60" height="18" rx="5" fill={c} opacity="0.8" />
          </>
        )}
        {product.category === "cama" && (
          <>
            <rect x="12" y="50" width="76" height="26" rx="4" fill={c} />
            <rect x="12" y="30" width="18" height="46" rx="4" fill={c} opacity="0.85" />
            <rect x="30" y="46" width="45" height="14" rx="3" fill="#fff" opacity="0.7" />
          </>
        )}
        {product.category === "mesa" && (
          <>
            <rect x="14" y="40" width="72" height="10" rx="3" fill={c} />
            <rect x="20" y="50" width="6" height="26" fill={c} />
            <rect x="74" y="50" width="6" height="26" fill={c} />
          </>
        )}
        {product.category === "silla" && (
          <>
            <rect x="35" y="20" width="10" height="40" rx="2" fill={c} />
            <rect x="35" y="52" width="34" height="9" rx="2" fill={c} />
            <rect x="37" y="61" width="5" height="18" fill={c} />
            <rect x="62" y="61" width="5" height="18" fill={c} />
          </>
        )}
        {product.category === "lampara" && (
          <>
            <polygon points="35,30 65,30 58,50 42,50" fill={c} />
            <rect x="48" y="50" width="4" height="28" fill={dark} />
            <rect x="38" y="78" width="24" height="5" rx="2" fill={dark} />
          </>
        )}
        {product.category === "estante" && (
          <>
            <rect x="24" y="20" width="52" height="60" rx="2" fill="none" stroke={c} strokeWidth="5" />
            <line x1="24" y1="40" x2="76" y2="40" stroke={c} strokeWidth="5" />
            <line x1="24" y1="60" x2="76" y2="60" stroke={c} strokeWidth="5" />
          </>
        )}
        {product.category === "decoracion" && (
          <>
            <ellipse cx="50" cy="55" rx="34" ry="20" fill={c} />
            <ellipse cx="50" cy="55" rx="22" ry="12" fill="#fff" opacity="0.4" />
          </>
        )}
      </svg>
    </div>
  );
}
