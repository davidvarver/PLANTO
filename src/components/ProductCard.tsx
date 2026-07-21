"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { formatMoney, categoryLabel, styleLabel } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { useCart } from "@/store/cart";

export function ProductCard({ product }: { product: ProductDTO }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_18px_40px_-24px_rgba(0,0,0,0.28)]">
      <Link
        href={`/producto/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-stone-100"
      >
        <ProductImage
          product={product}
          sizes="(max-width:768px) 50vw, 320px"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 badge bg-white/90 text-stone-700 shadow-sm backdrop-blur">
          {categoryLabel(product.category)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-stone-400">
          <span>{styleLabel(product.style)}</span>
          <span className="h-1 w-1 rounded-full bg-stone-300" />
          <span className="truncate">{product.sellerName}</span>
        </div>
        <Link href={`/producto/${product.id}`}>
          <h3 className="font-medium leading-tight text-stone-900 hover:underline">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-stone-400">
          {product.width}×{product.depth}×{product.height} cm
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-semibold">
            {formatMoney(product.price)}
          </span>
          <button
            className={added ? "btn-accent px-3.5 py-2 text-xs" : "btn-primary px-3.5 py-2 text-xs"}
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
