"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { formatMoney } from "@/lib/types";

interface Payout {
  sellerId: string;
  sellerName: string;
  gross: number;
  commission: number;
  payout: number;
}

interface OrderResult {
  orderId: string;
  total: number;
  commissionRate: number;
  commissionTotal: number;
  payouts: Payout[];
}

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [card, setCard] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderResult | null>(null);

  useEffect(() => setMounted(true), []);

  async function pay() {
    setError("");
    if (!name || !email) {
      setError("Ingresa tu nombre y correo.");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: name,
          buyerEmail: email,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al procesar el pago.");
        setProcessing(false);
        return;
      }
      setResult(data);
      clear();
    } catch {
      setError("Error de red al procesar el pago.");
    } finally {
      setProcessing(false);
    }
  }

  if (!mounted) return <div className="p-20" />;

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">
          ✓
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold">
          ¡Pago realizado!
        </h1>
        <p className="mt-2 text-stone-600">
          Orden <span className="font-mono">{result.orderId.slice(0, 8)}</span> ·
          Total {formatMoney(result.total)}
        </p>

        <div className="card mt-8 p-5 text-left">
          <h2 className="mb-3 text-sm font-semibold">
            Liquidación a vendedores (split payment)
          </h2>
          <p className="mb-3 text-xs text-stone-500">
            Comisión del marketplace: {(result.commissionRate * 100).toFixed(0)}% ·{" "}
            {formatMoney(result.commissionTotal)}
          </p>
          <div className="space-y-2">
            {result.payouts.map((p) => (
              <div
                key={p.sellerId}
                className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm"
              >
                <span>{p.sellerName}</span>
                <span className="text-stone-500">
                  venta {formatMoney(p.gross)} → liquida{" "}
                  <span className="font-semibold text-stone-900">
                    {formatMoney(p.payout)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <Link href="/catalogo" className="btn-accent px-6 py-3">
            Seguir comprando
          </Link>
          <Link href="/" className="btn-secondary px-5 py-3">
            Inicio
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold">
          No hay nada para pagar
        </h1>
        <Link href="/catalogo" className="mt-4 inline-block btn-accent px-6 py-3">
          Ir al marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-5xl py-10">
      <h1 className="mb-6 font-display text-4xl font-semibold">Pago</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold">Datos del comprador</h2>
          <div>
            <label className="label">Nombre completo</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
            />
          </div>
          <div>
            <label className="label">Correo electrónico</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
            />
          </div>
          <h2 className="pt-2 font-semibold">Pago (simulado)</h2>
          <div>
            <label className="label">Número de tarjeta</label>
            <input
              className="input"
              value={card}
              onChange={(e) => setCard(e.target.value)}
              placeholder="4242 4242 4242 4242"
            />
            <p className="mt-1 text-xs text-stone-500">
              Demo: no se procesa ningún cobro real.
            </p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <aside className="card h-fit space-y-3 p-5">
          <h2 className="font-semibold">Tu orden</h2>
          {items.map((i) => (
            <div
              key={i.product.id}
              className="flex justify-between text-sm text-stone-600"
            >
              <span>
                {i.quantity}× {i.product.name}
              </span>
              <span>{formatMoney(i.product.price * i.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold">
            <span>Total</span>
            <span>{formatMoney(total())}</span>
          </div>
          <button
            className="btn-accent w-full py-3"
            disabled={processing}
            onClick={pay}
          >
            {processing ? "Procesando…" : `Pagar ${formatMoney(total())}`}
          </button>
        </aside>
      </div>
    </div>
  );
}
