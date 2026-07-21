"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { formatMoney } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";

export default function CarritoPage() {
  const { items, setQuantity, remove, total } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="p-20" />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold">
          Tu carrito está vacío
        </h1>
        <p className="mt-2 text-stone-600">
          Explora el marketplace o diseña tu espacio en 3D.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/catalogo" className="btn-accent px-6 py-3">
            Ir al marketplace
          </Link>
          <Link href="/diseno" className="btn-secondary px-6 py-3">
            Diseñar en 3D
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-10">
      <h1 className="mb-6 font-display text-4xl font-semibold">Tu carrito</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="card flex items-center gap-4 p-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                <ProductImage product={product} />
              </div>
              <div className="flex-1">
                <Link
                  href={`/producto/${product.id}`}
                  className="font-medium hover:underline"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-stone-500">{product.sellerName}</p>
                <p className="mt-1 font-semibold">
                  {formatMoney(product.price)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center rounded-lg border border-stone-300">
                  <button
                    className="px-2 py-1"
                    onClick={() => setQuantity(product.id, quantity - 1)}
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <button
                    className="px-2 py-1"
                    onClick={() => setQuantity(product.id, quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  className="text-xs text-red-600 hover:underline"
                  onClick={() => remove(product.id)}
                >
                  Quitar
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="card h-fit space-y-4 p-5">
          <h2 className="font-semibold">Resumen</h2>
          <div className="flex justify-between text-sm">
            <span className="text-stone-600">Subtotal</span>
            <span>{formatMoney(total())}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-600">Envío</span>
            <span className="text-green-700">Gratis</span>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold">
            <span>Total</span>
            <span>{formatMoney(total())}</span>
          </div>
          <Link href="/checkout" className="btn-accent w-full py-3">
            Proceder al pago
          </Link>
          <p className="text-center text-xs text-stone-500">
            Checkout único aunque haya varios vendedores.
          </p>
        </aside>
      </div>
    </div>
  );
}
