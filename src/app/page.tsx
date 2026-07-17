import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { ProductDTO } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

async function getFeatured(): Promise<ProductDTO[]> {
  try {
    const rows = await prisma.product.findMany({
      take: 8,
      orderBy: { createdAt: "asc" },
      include: { seller: true },
    });
    return rows.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      style: p.style,
      price: p.price,
      stock: p.stock,
      color: p.color,
      width: p.width,
      depth: p.depth,
      height: p.height,
      imageUrl: p.imageUrl,
      sellerId: p.sellerId,
      sellerName: p.seller.name,
    }));
  } catch {
    return [];
  }
}

const steps = [
  {
    title: "Sube tu plano",
    desc: "Carga el plano (imagen o PDF) de tu casa o departamento.",
    icon: <UploadIcon />,
  },
  {
    title: "Conviértelo a 3D",
    desc: "Detectamos los muros del plano y generamos el 3D con sus medidas reales.",
    icon: <CubeIcon />,
  },
  {
    title: "Amuebla desde el marketplace",
    desc: "Elige muebles que se ajustan a tu presupuesto y colócalos en el 3D.",
    icon: <SofaIcon />,
  },
  {
    title: "Compra todo en un lugar",
    desc: "Un solo carrito, un solo pago. Nosotros liquidamos a cada vendedor.",
    icon: <BagIcon />,
  },
];

export default async function Home() {
  const featured = await getFeatured();

  return (
    <div>
      {/* HERO */}
      <section className="container-page grid items-center gap-12 py-14 md:grid-cols-2 md:py-20">
        <div>
          <span
            className="badge text-white"
            style={{ background: "var(--brand)" }}
          >
            Marketplace + diseño 3D
          </span>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Del plano 2D
            <br />
            al 3D{" "}
            <span style={{ color: "var(--brand)" }}>comprable</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-stone-600">
            Sube el plano de tu casa, visualízalo en 3D con sus medidas reales,
            amueblalo con productos del marketplace ajustados a tu presupuesto y
            cómpralo todo en un solo lugar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/diseno" className="btn-accent px-6 py-3 text-base">
              Diseñar mi espacio en 3D
            </Link>
            <Link href="/catalogo" className="btn-secondary px-6 py-3 text-base">
              Explorar marketplace
            </Link>
          </div>
          <p className="mt-4 text-sm text-stone-500">
            ¿Solo quieres comprar? El marketplace funciona sin usar el 3D.
          </p>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero/living.jpg"
              alt="Sala amueblada en 3D"
              className="h-[420px] w-full object-cover md:h-[520px]"
            />
          </div>
          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-stone-100 bg-white p-4 shadow-xl sm:block">
            <p className="text-xs text-stone-500">Presupuesto</p>
            <p className="text-lg font-semibold">$48,900 / $60,000</p>
            <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full"
                style={{ width: "82%", background: "var(--brand)" }}
              />
            </div>
          </div>
          <div className="absolute -right-4 top-6 hidden rounded-2xl border border-stone-100 bg-white px-4 py-3 shadow-xl sm:block">
            <p className="text-xs text-stone-500">Muro norte</p>
            <p className="text-lg font-semibold">4.20 m</p>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="border-y border-stone-200 bg-white">
        <div className="container-page py-14">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-semibold">
              Cómo funciona
            </h2>
            <p className="mt-2 text-stone-600">
              De un plano a un espacio amueblado y comprado, en cuatro pasos.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-4">
            {steps.map((s, i) => (
              <div
                key={i}
                className="rounded-2xl border border-stone-100 bg-stone-50/60 p-6"
              >
                <div
                  className="grid h-11 w-11 place-items-center rounded-xl text-white"
                  style={{ background: "var(--brand)" }}
                >
                  {s.icon}
                </div>
                <div className="mt-4 text-xs font-semibold text-stone-400">
                  PASO {i + 1}
                </div>
                <h3 className="mt-1 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-stone-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-page py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-display text-3xl font-semibold">Destacados</h2>
              <p className="mt-1 text-stone-600">
                Muebles y decoración de nuestros vendedores.
              </p>
            </div>
            <Link
              href="/catalogo"
              className="text-sm font-semibold hover:underline"
              style={{ color: "var(--brand)" }}
            >
              Ver todo →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 3D HIGHLIGHT */}
      <section className="bg-white">
        <div className="container-page grid items-center gap-12 py-16 md:grid-cols-2">
          <div className="order-2 grid grid-cols-2 gap-4 md:order-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero/room3.jpg"
              alt="Espacio 3D"
              className="col-span-2 h-56 w-full rounded-2xl object-cover shadow-lg"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero/room2.jpg"
              alt="Detalle 3D"
              className="h-40 w-full rounded-2xl object-cover shadow-lg"
            />
            <div
              className="grid h-40 place-items-center rounded-2xl p-4 text-center text-white shadow-lg"
              style={{ background: "var(--brand)" }}
            >
              <div>
                <p className="font-display text-3xl font-semibold">1 clic</p>
                <p className="text-sm opacity-90">compra desde el 3D</p>
              </div>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <span className="badge bg-stone-900 text-white">Visor 3D</span>
            <h2 className="mt-4 font-display text-3xl font-semibold">
              Ve tus muebles dentro de tu espacio, a escala real
            </h2>
            <p className="mt-4 text-stone-600">
              Cada producto conserva sus medidas reales. Arrastra, gira y
              acomoda los muebles en tu 3D, controla tu presupuesto en vivo y
              compra la pieza que te gustó sin salir del visor.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              <Check>Medidas reales tomadas del plano</Check>
              <Check>Presupuesto acumulado en tiempo real</Check>
              <Check>Compra por pieza o el diseño completo</Check>
            </ul>
            <Link href="/diseno" className="btn-accent mt-8 px-6 py-3">
              Probar el diseñador 3D
            </Link>
          </div>
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="container-page py-16">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-900 px-8 py-12 text-white md:px-14">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-3xl font-semibold">
                ¿Vendes muebles o decoración?
              </h2>
              <p className="mt-3 max-w-xl text-stone-300">
                Da de alta tus productos y véndelos en el mismo marketplace, con
                un checkout único. Te liquidamos tus ventas menos la comisión.
              </p>
            </div>
            <Link
              href="/vendedor"
              className="btn bg-white px-7 py-3 text-stone-900 hover:bg-stone-100"
            >
              Empezar a vender
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Check({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-stone-700">
      <span
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
        style={{ background: "var(--brand)" }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {children}
    </li>
  );
}

function UploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 16V4m0 0L7 9m5-5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function CubeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M3 7l9 5 9-5M12 12v10" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
function SofaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M2 13a2 2 0 0 1 2 2v3h16v-3a2 2 0 1 1 2-2v3a2 2 0 0 1-2 2v1M2 13v5a2 2 0 0 0 2 2v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M6 7h12l-1 13H7L6 7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 7a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
