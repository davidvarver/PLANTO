"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { formatMoney, categoryLabel, styleLabel } from "@/lib/types";
import { ProductThumb } from "./ProductThumb";
import { useCart } from "@/store/cart";

export function ProductCard({ product }: { product: ProductDTO }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  return (
    <div className="card group flex flex-col overflow-hidden">
      <Link href={`/producto/${product.id}`}>
        <ProductThumb product={product} className="aspect-[4/3] w-full" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span className="rounded-full bg-stone-100 px-2 py-0.5">
            {categoryLabel(product.category)}
          </span>
          <span>{styleLabel(product.style)}</span>
        </div>
        <Link href={`/producto/${product.id}`}>
          <h3 className="font-medium leading-tight hover:underline">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-stone-500">
          {product.width}×{product.depth}×{product.height} cm · {product.sellerName}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-semibold">
            {formatMoney(product.price)}
          </span>
          <button
            className="btn-primary px-3 py-1.5 text-xs"
            onClick={() => {
              add(product);
              setAdded(true);
              setTimeout(() => setAdded(false), 1200);
            }}
          >
            {added ? "Agregado ✓" : "Agregar"}
          </button>
        </div>
      </div>
    </div>
  );
}
