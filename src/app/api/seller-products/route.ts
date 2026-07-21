import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    sellerId,
    name,
    description,
    category,
    style,
    price,
    stock,
    color,
    width,
    depth,
    height,
    imageUrl,
  } = body ?? {};

  if (!sellerId || !name || !category || price == null) {
    return NextResponse.json(
      { error: "Faltan campos obligatorios (vendedor, nombre, categoría, precio)" },
      { status: 400 }
    );
  }

  const seller = await prisma.seller.findUnique({ where: { id: sellerId } });
  if (!seller) {
    return NextResponse.json(
      { error: "Vendedor no encontrado" },
      { status: 404 }
    );
  }

  const product = await prisma.product.create({
    data: {
      sellerId,
      name,
      description: description || "",
      category,
      style: style || "moderno",
      price: Number(price),
      stock: stock != null ? Number(stock) : 10,
      color: color || "#b0a08f",
      width: Number(width) || 100,
      depth: Number(depth) || 100,
      height: Number(height) || 100,
      imageUrl: imageUrl || "",
    },
  });

  return NextResponse.json(product, { status: 201 });
}
