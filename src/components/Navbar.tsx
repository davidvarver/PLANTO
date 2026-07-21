"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";

const links = [
  { href: "/catalogo", label: "Marketplace" },
  { href: "/diseno", label: "Diseñar en 3D" },
  { href: "/vendedor", label: "Vender" },
];

export function Navbar() {
  const pathname = usePathname();
  const count = useCart((s) => s.count());
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-stone-200 bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="container-page flex h-full items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span
            className="grid h-9 w-9 place-items-center rounded-xl text-white"
            style={{ background: "var(--brand)" }}
          >
            <LeafMark />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            Planto
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active =
              pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/diseno"
            className="hidden btn-accent px-4 py-2 text-xs sm:inline-flex"
          >
            Diseñar mi espacio
          </Link>
          <Link
            href="/carrito"
            className="relative grid h-10 w-10 place-items-center rounded-full border border-stone-300 bg-white hover:bg-stone-50"
            aria-label="Carrito"
          >
            <CartIcon />
            {mounted && count > 0 && (
              <span
                className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white"
                style={{ background: "var(--accent)" }}
              >
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

function LeafMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 20c0-8 6-14 16-16-2 10-8 16-16 16Z" fill="white" />
      <path
        d="M8 16c3-4 6-6 10-8"
        stroke="var(--brand)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 3h2l2.4 12.3a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.78L21 8H6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="20" r="1.4" fill="currentColor" />
      <circle cx="17.5" cy="20" r="1.4" fill="currentColor" />
    </svg>
  );
}
