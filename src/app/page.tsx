import Link from "next/link";

const steps = [
  {
    n: "1",
    title: "Sube tu plano",
    desc: "Carga el plano (imagen o PDF) de tu casa o departamento.",
  },
  {
    n: "2",
    title: "Conviértelo a 3D",
    desc: "Traza los muros sobre el plano, calibra las medidas y genera el 3D navegable.",
  },
  {
    n: "3",
    title: "Amuebla desde el marketplace",
    desc: "Elige muebles y decoración que se ajustan a tu presupuesto y colócalos en el 3D.",
  },
  {
    n: "4",
    title: "Compra todo en un lugar",
    desc: "Un solo carrito, un solo pago. Nosotros liquidamos a cada vendedor.",
  },
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              Marketplace + diseño 3D
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Del plano 2D al 3D <span className="text-amber-700">comprable</span>
            </h1>
            <p className="mt-4 max-w-lg text-lg text-stone-600">
              Sube el plano de tu casa, visualízalo en 3D con sus medidas reales,
              amueblalo con productos del marketplace ajustados a tu presupuesto y
              cómpralo todo en un solo lugar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/diseno" className="btn-primary px-5 py-3">
                Diseñar mi espacio en 3D
              </Link>
              <Link href="/catalogo" className="btn-secondary px-5 py-3">
                Explorar marketplace
              </Link>
            </div>
            <p className="mt-4 text-sm text-stone-500">
              ¿Solo quieres comprar? El marketplace funciona sin usar el 3D.
            </p>
          </div>

          <div className="card grid grid-cols-2 gap-3 p-4">
            {steps.map((s) => (
              <div
                key={s.n}
                className="rounded-lg border border-stone-100 bg-stone-50 p-4"
              >
                <div className="grid h-8 w-8 place-items-center rounded-full bg-stone-900 text-sm font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
                <p className="mt-1 text-xs text-stone-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 md:grid-cols-3">
          <Feature
            title="Marketplace centralizado"
            desc="Fábricas, tiendas y vendedores publican aquí. Tú compras todo en un solo checkout."
          />
          <Feature
            title="2D → 3D con medidas"
            desc="Convierte tu plano en un modelo 3D navegable que respeta las medidas reales."
          />
          <Feature
            title="Compra desde el 3D"
            desc="Haz clic en el mueble que te gustó dentro del 3D y agrégalo al carrito al instante."
          />
        </div>
      </section>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-stone-600">{desc}</p>
    </div>
  );
}
