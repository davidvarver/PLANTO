"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { ProductDTO } from "@/lib/types";
import { formatMoney, categoryLabel, styleLabel } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";
import { useCart } from "@/store/cart";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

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
    <div className="container-page py-8">
      <Link
        href="/catalogo"
        className="text-sm text-stone-500 hover:text-stone-900 hover:underline"
      >
        ← Volver al marketplace
      </Link>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <div>
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-stone-100 shadow-sm">
            <ProductImage product={product} />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
              >
                <ProductImage product={product} className="opacity-90" />
              </div>
            ))}
            <div className="grid aspect-square place-items-center rounded-xl border border-dashed border-stone-300 text-center text-[11px] font-medium text-stone-500">
              Ver en 3D
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs">
            <span
              className="badge text-white"
              style={{ background: "var(--brand)" }}
            >
              {categoryLabel(product.category)}
            </span>
            <span className="text-stone-400">{styleLabel(product.style)}</span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight">
            {product.name}
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            Vendido por{" "}
            <span className="font-medium text-stone-700">
              {product.sellerName}
            </span>
          </p>
          <p className="mt-5 leading-relaxed text-stone-700">
            {product.description}
          </p>

          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Spec label="Ancho" value={`${product.width} cm`} />
            <Spec label="Fondo" value={`${product.depth} cm`} />
            <Spec label="Alto" value={`${product.height} cm`} />
          </dl>

          <p className="mt-6 text-4xl font-semibold">
            {formatMoney(product.price)}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-stone-300">
              <button
                className="px-4 py-2 text-lg text-stone-600"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <button
                className="px-4 py-2 text-lg text-stone-600"
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
            <button
              className="btn-secondary flex-1"
              onClick={() => {
                add(product, qty);
                setAdded(true);
                setTimeout(() => setAdded(false), 1400);
              }}
            >
              {added ? "Agregado ✓" : "Agregar al carrito"}
            </button>
            <button
              className="btn-accent flex-1"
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
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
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
    <div className="rounded-2xl border border-stone-200 bg-white p-3">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
