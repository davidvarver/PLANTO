"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductDTO } from "@/lib/types";
import { CATEGORIES, formatMoney } from "@/lib/types";
import { useDesign } from "@/store/design";
import { useCart } from "@/store/cart";
import { PlanEditor } from "@/components/design/PlanEditor";
import { ProductImage } from "@/components/ProductImage";

const Scene3D = dynamic(
  () => import("@/components/design/Scene3D").then((m) => m.Scene3D),
  { ssr: false, loading: () => <div className="grid h-full place-items-center text-stone-400">Cargando 3D…</div> }
);

export default function DisenoPage() {
  const router = useRouter();
  const {
    roomPoints,
    budget,
    setBudget,
    placed,
    addItem,
    removeItem,
    rotateItem,
    selectedUid,
    select,
    placedTotal,
    clearDesign,
  } = useDesign();
  const addToCart = useCart((s) => s.add);

  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [cat, setCat] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    params.set("maxPrice", "20000");
    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then(setProducts);
  }, [cat]);

  if (!mounted) return <div className="p-20" />;

  const hasRoom = roomPoints.length >= 3;
  const showEditor = editing || !hasRoom;

  const total = placedTotal();
  const pct = budget > 0 ? Math.min(100, (total / budget) * 100) : 0;
  const over = total > budget;

  function addAllToCart() {
    placed.forEach((p) => addToCart(p.product));
    router.push("/carrito");
  }

  if (showEditor) {
    return (
      <div className="container-page py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold">
              Convierte tu plano en 3D
            </h1>
            <p className="text-sm text-stone-600">
              Sube el plano, traza los muros, calibra las medidas y genera el 3D.
            </p>
          </div>
          {hasRoom && (
            <button className="btn-secondary" onClick={() => setEditing(false)}>
              ← Volver al 3D
            </button>
          )}
        </div>
        <PlanEditor onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Tu espacio en 3D</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setEditing(true)}>
            Editar plano
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              clearDesign();
              setEditing(true);
            }}
          >
            Nuevo
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        {/* Visor 3D */}
        <div className="card overflow-hidden" style={{ height: "70vh" }}>
          <Scene3D />
        </div>

        {/* Panel lateral */}
        <aside className="space-y-4">
          {/* Presupuesto */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Presupuesto</h2>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-stone-500">MXN</span>
                <input
                  className="w-24 rounded border border-stone-300 px-2 py-1 text-right"
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-stone-100">
              <div
                className={`h-full transition-all ${
                  over ? "bg-red-500" : "bg-green-600"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className={over ? "font-semibold text-red-600" : ""}>
                {formatMoney(total)}
              </span>
              <span className="text-stone-500">
                {over
                  ? `${formatMoney(total - budget)} sobre presupuesto`
                  : `${formatMoney(budget - total)} disponible`}
              </span>
            </div>
          </div>

          {/* Catálogo para colocar */}
          <div className="card p-5">
            <h2 className="mb-2 text-sm font-semibold">
              Agregar muebles al 3D
            </h2>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <MiniChip active={!cat} onClick={() => setCat("")}>
                Todos
              </MiniChip>
              {CATEGORIES.map((c) => (
                <MiniChip
                  key={c.value}
                  active={cat === c.value}
                  onClick={() => setCat(c.value)}
                >
                  {c.label}
                </MiniChip>
              ))}
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {products.map((p) => {
                const fits = total + p.price <= budget;
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-lg border border-stone-200 p-2"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                      <ProductImage product={p} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-stone-500">
                        {formatMoney(p.price)}
                        {!fits && (
                          <span className="ml-1 text-amber-600">
                            · excede presupuesto
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      className="btn-accent px-3 py-1.5 text-xs"
                      onClick={() => addItem(p)}
                    >
                      + 3D
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Colocados */}
          <div className="card p-5">
            <h2 className="mb-2 text-sm font-semibold">
              En tu espacio ({placed.length})
            </h2>
            {placed.length === 0 ? (
              <p className="text-xs text-stone-500">
                Agrega muebles y arrástralos en el 3D para colocarlos.
              </p>
            ) : (
              <div className="space-y-2">
                {placed.map((item) => (
                  <div
                    key={item.uid}
                    className={`rounded-lg border p-2 ${
                      selectedUid === item.uid
                        ? "border-amber-500 bg-amber-50"
                        : "border-stone-200"
                    }`}
                    onClick={() => select(item.uid)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate text-sm font-medium">
                        {item.product.name}
                      </span>
                      <span className="text-sm">
                        {formatMoney(item.product.price)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      <button
                        className="rounded border border-stone-300 px-2 py-0.5 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          rotateItem(item.uid, item.rot - Math.PI / 8);
                        }}
                      >
                        ⟲
                      </button>
                      <button
                        className="rounded border border-stone-300 px-2 py-0.5 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          rotateItem(item.uid, item.rot + Math.PI / 8);
                        }}
                      >
                        ⟳
                      </button>
                      <button
                        className="rounded border border-stone-300 px-2 py-0.5 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(item.product);
                        }}
                      >
                        Comprar
                      </button>
                      <button
                        className="ml-auto rounded border border-red-200 px-2 py-0.5 text-xs text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(item.uid);
                        }}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {placed.length > 0 && (
            <button className="btn-accent w-full py-3" onClick={addAllToCart}>
              Comprar todo ({formatMoney(total)})
            </button>
          )}
          <Link
            href="/catalogo"
            className="block text-center text-sm text-stone-500 hover:underline"
          >
            Ver todo el marketplace
          </Link>
        </aside>
      </div>
    </div>
  );
}

function MiniChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2 py-0.5 text-xs ${
        active
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-300 text-stone-600 hover:bg-stone-100"
      }`}
    >
      {children}
    </button>
  );
}
