"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { CATEGORIES, STYLES, formatMoney } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export default function CatalogoPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [style, setStyle] = useState("");
  const [maxPrice, setMaxPrice] = useState(20000);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (style) params.set("style", style);
    if (search) params.set("search", search);
    params.set("maxPrice", String(maxPrice));

    const t = setTimeout(() => {
      fetch(`/api/products?${params.toString()}`)
        .then((r) => r.json())
        .then((data) => {
          setProducts(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [category, style, search, maxPrice]);

  const activeFilters = useMemo(
    () => Boolean(category || style || search || maxPrice < 20000),
    [category, style, search, maxPrice]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Marketplace</h1>
        <p className="text-sm text-stone-600">
          Todos los productos se compran aquí, en un solo lugar.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="card h-fit space-y-5 p-5">
          <div>
            <label className="label">Buscar</label>
            <input
              className="input"
              placeholder="sofá, mesa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Categoría</label>
            <div className="flex flex-wrap gap-2">
              <Chip active={!category} onClick={() => setCategory("")}>
                Todas
              </Chip>
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.value}
                  active={category === c.value}
                  onClick={() => setCategory(c.value)}
                >
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Estilo</label>
            <div className="flex flex-wrap gap-2">
              <Chip active={!style} onClick={() => setStyle("")}>
                Todos
              </Chip>
              {STYLES.map((s) => (
                <Chip
                  key={s.value}
                  active={style === s.value}
                  onClick={() => setStyle(s.value)}
                >
                  {s.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="label">
              Precio máximo: {formatMoney(maxPrice)}
            </label>
            <input
              type="range"
              min={500}
              max={20000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-stone-900"
            />
          </div>

          {activeFilters && (
            <button
              className="btn-secondary w-full"
              onClick={() => {
                setCategory("");
                setStyle("");
                setSearch("");
                setMaxPrice(20000);
              }}
            >
              Limpiar filtros
            </button>
          )}
        </aside>

        <section>
          {loading ? (
            <div className="py-20 text-center text-stone-500">Cargando…</div>
          ) : products.length === 0 ? (
            <div className="card p-10 text-center text-stone-500">
              No hay productos con esos filtros.
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-stone-500">
                {products.length} producto(s)
              </p>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Chip({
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
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-300 bg-white text-stone-600 hover:bg-stone-100"
      }`}
    >
      {children}
    </button>
  );
}
