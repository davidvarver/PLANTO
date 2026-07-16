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
    {
      name: "Sofá Milán 3 plazas",
      description: "Sofá tapizado en tela, cómodo y elegante.",
      category: "sofa",
      style: "moderno",
      price: 12999,
      color: "#5b7c8d",
      width: 220,
      depth: 95,
      height: 85,
      sellerId: mueblesNorte.id,
    },
    {
      name: "Sofá Industrial Cuero",
      description: "Sofá de cuero sintético estilo industrial.",
      category: "sofa",
      style: "industrial",
      price: 18500,
      color: "#6b4f3a",
      width: 200,
      depth: 90,
      height: 80,
      sellerId: mueblesNorte.id,
    },
    {
      name: "Cama King Nube",
      description: "Cama king size con cabecera acolchada.",
      category: "cama",
      style: "moderno",
      price: 15999,
      color: "#c9b8a3",
      width: 200,
      depth: 210,
      height: 120,
      sellerId: mueblesNorte.id,
    },
    {
      name: "Cama Queen Minimal",
      description: "Cama queen de líneas simples en madera clara.",
      category: "cama",
      style: "minimalista",
      price: 10999,
      color: "#d8cbb6",
      width: 160,
      depth: 200,
      height: 100,
      sellerId: mueblesNorte.id,
    },
    {
      name: "Mesa de Comedor Roble",
      description: "Mesa de comedor de roble macizo para 6 personas.",
      category: "mesa",
      style: "clasico",
      price: 8999,
      color: "#8a5a3b",
      width: 180,
      depth: 90,
      height: 75,
      sellerId: decoHogar.id,
    },
    {
      name: "Mesa de Centro Cristal",
      description: "Mesa de centro con superficie de cristal templado.",
      category: "mesa",
      style: "moderno",
      price: 4599,
      color: "#9fb0b5",
      width: 110,
      depth: 60,
      height: 42,
      sellerId: decoHogar.id,
    },
    {
      name: "Silla Escandinava",
      description: "Silla de madera con asiento tapizado.",
      category: "silla",
      style: "minimalista",
      price: 1899,
      color: "#c98b5a",
      width: 48,
      depth: 52,
      height: 82,
      sellerId: decoHogar.id,
    },
    {
      name: "Sillón Reposet",
      description: "Sillón reclinable de gran confort.",
      category: "silla",
      style: "clasico",
      price: 7499,
      color: "#7a5c48",
      width: 85,
      depth: 90,
      height: 100,
      sellerId: decoHogar.id,
    },
    {
      name: "Lámpara de Pie Arco",
      description: "Lámpara de pie tipo arco con base de mármol.",
      category: "lampara",
      style: "moderno",
      price: 3299,
      color: "#2f2f2f",
      width: 40,
      depth: 40,
      height: 190,
      sellerId: iluMax.id,
    },
    {
      name: "Lámpara de Mesa Nórdica",
      description: "Lámpara de mesa con pantalla textil.",
      category: "lampara",
      style: "minimalista",
      price: 999,
      color: "#e0d5c0",
      width: 30,
      depth: 30,
      height: 55,
      sellerId: iluMax.id,
    },
    {
      name: "Estante Modular",
      description: "Librero/estante modular de 5 niveles.",
      category: "estante",
      style: "industrial",
      price: 5499,
      color: "#4a4a4a",
      width: 120,
      depth: 35,
      height: 180,
      sellerId: mueblesNorte.id,
    },
    {
      name: "Tapete Boho",
      description: "Tapete decorativo tejido a mano.",
      category: "decoracion",
      style: "clasico",
      price: 2199,
      color: "#b5794f",
      width: 200,
      depth: 140,
      height: 2,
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
