import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="container-page grid gap-8 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-lg text-white"
              style={{ background: "var(--brand)" }}
            >
              <LeafMark />
            </span>
            <span className="font-display text-lg font-semibold">Planto</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-stone-500">
            Del plano 2D al 3D comprable. Diseña tu espacio y compra todo en un
            solo lugar.
          </p>
        </div>

        <FooterCol
          title="Producto"
          links={[
            { href: "/catalogo", label: "Marketplace" },
            { href: "/diseno", label: "Diseñar en 3D" },
            { href: "/vendedor", label: "Vender" },
          ]}
        />
        <FooterCol
          title="Compañía"
          links={[
            { href: "/", label: "Nosotros" },
            { href: "/", label: "Cómo funciona" },
            { href: "/", label: "Contacto" },
          ]}
        />
        <div>
          <h4 className="text-sm font-semibold">Recibe novedades</h4>
          <div className="mt-3 flex gap-2">
            <input className="input" placeholder="tu@correo.com" />
            <button className="btn-primary shrink-0">OK</button>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-200">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-stone-400 sm:flex-row">
          <span>© {new Date().getFullYear()} Planto · MVP demostrativo</span>
          <span>Pagos simulados · Imágenes de referencia (Unsplash)</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-stone-500">
        {links.map((l, i) => (
          <li key={i}>
            <Link href={l.href} className="hover:text-stone-900">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LeafMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20c0-8 6-14 16-16-2 10-8 16-16 16Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M8 16c3-4 6-6 10-8"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
