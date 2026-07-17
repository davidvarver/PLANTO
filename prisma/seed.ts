import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.seller.deleteMany();

  const mueblesNorte = await prisma.seller.create({
    data: {
      name: "Muebles del Norte",
      email: "ventas@mueblesnorte.com",
      payoutRef: "acct_norte_001",
    },
  });

  const decoHogar = await prisma.seller.create({
    data: {
      name: "Deco Hogar",
      email: "hola@decohogar.com",
      payoutRef: "acct_deco_002",
    },
  });

  const iluMax = await prisma.seller.create({
    data: {
      name: "IluMax Iluminación",
      email: "contacto@ilumax.com",
      payoutRef: "acct_ilumax_003",
    },
  });

  const products = [
    // ---- Sofás ----
    {
      name: "Sofá Escandinavo Verde",
      description:
        "Sofá de 3 plazas tapizado en terciopelo verde, con patas de madera de haya. Cómodo, resistente y con un acabado premium que da carácter a cualquier sala.",
      category: "sofa",
      style: "moderno",
      price: 14999,
      color: "#3f6b5a",
      width: 220,
      depth: 95,
      height: 85,
      imageUrl: "/products/sofa-verde.jpg",
      sellerId: mueblesNorte.id,
    },
    {
      name: "Sofá Terracota 2 plazas",
      description:
        "Sofá compacto en tela terracota, ideal para espacios pequeños o lofts. Espuma de alta densidad y estructura de madera certificada.",
      category: "sofa",
      style: "industrial",
      price: 12500,
      color: "#c1502e",
      width: 190,
      depth: 92,
      height: 82,
      imageUrl: "/products/sofa-terracota.jpg",
      sellerId: mueblesNorte.id,
    },
    {
      name: "Sofá Capitoné Gris",
      description:
        "Sofá clásico con respaldo capitoné y tapizado gris. Elegancia atemporal con la comodidad de un asiento profundo.",
      category: "sofa",
      style: "clasico",
      price: 17900,
      color: "#8a8f96",
      width: 210,
      depth: 90,
      height: 90,
      imageUrl: "/products/sofa-gris.jpg",
      sellerId: mueblesNorte.id,
    },
    // ---- Camas ----
    {
      name: "Cama Chester Beige",
      description:
        "Cama matrimonial con cabecera capitoné tapizada en lino beige. Incluye base reforzada; colchón no incluido.",
      category: "cama",
      style: "clasico",
      price: 15999,
      color: "#cbb79c",
      width: 180,
      depth: 210,
      height: 120,
      imageUrl: "/products/cama-chester.jpg",
      sellerId: mueblesNorte.id,
    },
    {
      name: "Cama Nórdica Roble",
      description:
        "Cama queen de líneas simples en madera de roble claro. Estilo escandinavo, perfecta para recámaras minimalistas.",
      category: "cama",
      style: "minimalista",
      price: 10999,
      color: "#d8cbb6",
      width: 160,
      depth: 200,
      height: 100,
      imageUrl: "/products/cama-nordica.jpg",
      sellerId: mueblesNorte.id,
    },
    {
      name: "Cama King Contemporánea",
      description:
        "Cama king size con base tapizada oscura y cabecera baja. Diseño contemporáneo de gran presencia.",
      category: "cama",
      style: "moderno",
      price: 18900,
      color: "#2e3138",
      width: 200,
      depth: 210,
      height: 110,
      imageUrl: "/products/cama-king.jpg",
      sellerId: mueblesNorte.id,
    },
    // ---- Mesas ----
    {
      name: "Mesa Redonda Blanca",
      description:
        "Mesa redonda estilo Eames con cubierta blanca y patas de madera. Ideal para comedores pequeños o espacios de trabajo.",
      category: "mesa",
      style: "moderno",
      price: 4599,
      color: "#eae7e1",
      width: 110,
      depth: 110,
      height: 74,
      imageUrl: "/products/mesa-redonda.jpg",
      sellerId: decoHogar.id,
    },
    {
      name: "Mesa de Comedor Roble",
      description:
        "Mesa de comedor de roble macizo para 6 personas. Acabado natural que resalta la veta de la madera.",
      category: "mesa",
      style: "clasico",
      price: 8999,
      color: "#8a5a3b",
      width: 180,
      depth: 90,
      height: 75,
      imageUrl: "/products/mesa-roble.jpg",
      sellerId: decoHogar.id,
    },
    // ---- Sillas / sillones ----
    {
      name: "Sillón de Lectura Gris",
      description:
        "Sillón individual tapizado en gris con respaldo alto y patas de madera. El rincón de lectura perfecto.",
      category: "silla",
      style: "moderno",
      price: 6800,
      color: "#9aa0a6",
      width: 80,
      depth: 85,
      height: 95,
      imageUrl: "/products/sillon-lectura.jpg",
      sellerId: decoHogar.id,
    },
    {
      name: "Banco Alto Nórdico",
      description:
        "Banco de barra en madera clara, apilable y ligero. Perfecto para desayunadores e islas de cocina.",
      category: "silla",
      style: "minimalista",
      price: 1499,
      color: "#d8d2c4",
      width: 40,
      depth: 40,
      height: 75,
      imageUrl: "/products/banco-alto.jpg",
      sellerId: decoHogar.id,
    },
    {
      name: "Silla Windsor Madera",
      description:
        "Silla clásica Windsor de madera maciza, con respaldo de barrotes torneados. Robusta y con encanto vintage.",
      category: "silla",
      style: "clasico",
      price: 1899,
      color: "#b5824a",
      width: 46,
      depth: 50,
      height: 92,
      imageUrl: "/products/silla-windsor.jpg",
      sellerId: decoHogar.id,
    },
    {
      name: "Silla Tapizada Gris",
      description:
        "Silla de comedor tapizada en gris con patas de madera. Comodidad y diseño para tu comedor.",
      category: "silla",
      style: "moderno",
      price: 2499,
      color: "#9498a0",
      width: 55,
      depth: 58,
      height: 88,
      imageUrl: "/products/silla-tapizada.jpg",
      sellerId: decoHogar.id,
    },
    // ---- Lámparas ----
    {
      name: "Lámpara de Pie Industrial",
      description:
        "Lámpara de pie metálica en negro mate con cabezal orientable. Estilo industrial para iluminar cualquier rincón.",
      category: "lampara",
      style: "industrial",
      price: 2299,
      color: "#2f2f2f",
      width: 35,
      depth: 35,
      height: 150,
      imageUrl: "/products/lampara-pie.jpg",
      sellerId: iluMax.id,
    },
    // ---- Estantes ----
    {
      name: "Librero Biblioteca",
      description:
        "Librero modular de gran capacidad en madera clara. Múltiples nichos para libros, plantas y decoración.",
      category: "estante",
      style: "industrial",
      price: 5499,
      color: "#b89968",
      width: 120,
      depth: 35,
      height: 180,
      imageUrl: "/products/librero.jpg",
      sellerId: mueblesNorte.id,
    },
    // ---- Decoración ----
    {
      name: "Tapete Persa Clásico",
      description:
        "Tapete tejido con patrón persa en tonos tierra. Aporta calidez y textura a salas y recámaras.",
      category: "decoracion",
      style: "clasico",
      price: 2199,
      color: "#b0a58c",
      width: 200,
      depth: 140,
      height: 2,
      imageUrl: "/products/tapete-persa.jpg",
      sellerId: decoHogar.id,
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  console.log("Seed completado:", {
    sellers: 3,
    products: products.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
