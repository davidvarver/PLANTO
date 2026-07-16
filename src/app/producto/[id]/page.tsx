"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { ProductDTO } from "@/lib/types";
import {
  formatMoney,
  categoryLabel,
  styleLabel,
} from "@/lib/types";
import { ProductThumb } from "@/components/ProductThumb";
import { useCart } from "@/store/cart";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading)
    return <div className="p-20 text-center text-stone-500">Cargando…</div>;
  if (!product)
    return (
      <div className="p-20 text-center text-stone-500">
        Producto no encontrado.{" "}
        <Link href="/catalogo" className="underline">
          Volver al marketplace
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/catalogo" className="text-sm text-stone-500 hover:underline">
        ← Volver al marketplace
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <ProductThumb
          product={product}
          className="aspect-square w-full rounded-xl"
        />
        <div>
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="rounded-full bg-stone-100 px-2 py-0.5">
              {categoryLabel(product.category)}
            </span>
            <span>{styleLabel(product.style)}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
          <p className="mt-1 text-sm text-stone-500">
            Vendido por {product.sellerName}
          </p>
          <p className="mt-4 text-stone-700">{product.description}</p>

          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Spec label="Ancho" value={`${product.width} cm`} />
            <Spec label="Fondo" value={`${product.depth} cm`} />
            <Spec label="Alto" value={`${product.height} cm`} />
          </dl>

          <p className="mt-6 text-4xl font-bold">
            {formatMoney(product.price)}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-stone-300">
              <button
                className="px-3 py-2 text-lg"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="w-10 text-center">{qty}</span>
              <button
                className="px-3 py-2 text-lg"
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
            <button
              className="btn-secondary flex-1"
              onClick={() => add(product, qty)}
            >
              Agregar al carrito
            </button>
            <button
              className="btn-primary flex-1"
              onClick={() => {
                add(product, qty);
                router.push("/carrito");
              }}
            >
              Comprar ahora
            </button>
          </div>

          <Link
            href="/diseno"
            className="mt-4 block text-center text-sm text-amber-700 hover:underline"
          >
            Ver este tipo de producto en tu espacio 3D →
          </Link>
        </div>
      </div>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
