"use client";

import { useEffect, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { CATEGORIES, STYLES, formatMoney } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";

interface Seller {
  id: string;
  name: string;
  email: string;
  productCount: number;
}

export default function VendedorPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [sellerId, setSellerId] = useState("");
  const [products, setProducts] = useState<ProductDTO[]>([]);

  // registro de nuevo vendedor
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // alta de producto
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "sofa",
    style: "moderno",
    price: "",
    stock: "10",
    color: "#7c9aa5",
    width: "150",
    depth: "80",
    height: "80",
  });
  const [msg, setMsg] = useState("");

  async function loadSellers() {
    const s = await fetch("/api/sellers").then((r) => r.json());
    setSellers(s);
    if (!sellerId && s.length) setSellerId(s[0].id);
  }

  useEffect(() => {
    loadSellers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sellerId) return;
    fetch(`/api/products?sellerId=${sellerId}`)
      .then((r) => r.json())
      .then(setProducts);
  }, [sellerId, msg]);

  async function registerSeller() {
    if (!newName || !newEmail) return;
    const res = await fetch("/api/sellers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, email: newEmail }),
    });
    const s = await res.json();
    setNewName("");
    setNewEmail("");
    await loadSellers();
    setSellerId(s.id);
  }

  async function createProduct() {
    setMsg("");
    if (!form.name || !form.price) {
      setMsg("Nombre y precio son obligatorios.");
      return;
    }
    const res = await fetch("/api/seller-products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sellerId }),
    });
    if (!res.ok) {
      const d = await res.json();
      setMsg(d.error || "Error al crear el producto.");
      return;
    }
    setMsg("Producto publicado ✓ (ya aparece en el marketplace)");
    setForm((f) => ({ ...f, name: "", description: "", price: "" }));
  }

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-semibold">Portal del vendedor</h1>
      <p className="mt-1 text-stone-600">
        Da de alta tus productos. Se publican en el mismo marketplace y se venden
        en un checkout único; te liquidamos tus ventas menos la comisión.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-6">
          <div className="card p-5">
            <label className="label">Vender como</label>
            <select
              className="input"
              value={sellerId}
              onChange={(e) => setSellerId(e.target.value)}
            >
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.productCount})
                </option>
              ))}
            </select>
          </div>

          <div className="card space-y-3 p-5">
            <h2 className="text-sm font-semibold">Registrar nuevo vendedor</h2>
            <input
              className="input"
              placeholder="Nombre de la tienda/fábrica"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              className="input"
              placeholder="correo@vendedor.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <button className="btn-secondary w-full" onClick={registerSeller}>
              Registrar
            </button>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 font-semibold">Publicar producto</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Nombre</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Descripción</label>
                <textarea
                  className="input"
                  rows={2}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Categoría</label>
                <select
                  className="input"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Estilo</label>
                <select
                  className="input"
                  value={form.style}
                  onChange={(e) => set("style", e.target.value)}
                >
                  {STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Precio (MXN)</label>
                <input
                  className="input"
                  type="number"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Stock</label>
                <input
                  className="input"
                  type="number"
                  value={form.stock}
                  onChange={(e) => set("stock", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="label">Ancho (cm)</label>
                  <input
                    className="input"
                    type="number"
                    value={form.width}
                    onChange={(e) => set("width", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Fondo (cm)</label>
                  <input
                    className="input"
                    type="number"
                    value={form.depth}
                    onChange={(e) => set("depth", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Alto (cm)</label>
                  <input
                    className="input"
                    type="number"
                    value={form.height}
                    onChange={(e) => set("height", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">Color (para el 3D)</label>
                <input
                  className="h-10 w-full rounded-lg border border-stone-300"
                  type="color"
                  value={form.color}
                  onChange={(e) => set("color", e.target.value)}
                />
              </div>
            </div>
            {msg && (
              <p
                className={`mt-3 text-sm ${
                  msg.includes("✓") ? "text-green-700" : "text-red-600"
                }`}
              >
                {msg}
              </p>
            )}
            <button className="btn-accent mt-4" onClick={createProduct}>
              Publicar producto
            </button>
          </div>

          <div>
            <h2 className="mb-3 font-semibold">
              Mis productos ({products.length})
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {products.map((p) => (
                <div key={p.id} className="card overflow-hidden">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                    <ProductImage product={p} />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium leading-tight">{p.name}</p>
                    <p className="text-sm font-semibold">
                      {formatMoney(p.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
