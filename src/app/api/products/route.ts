import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category") || undefined;
  const style = sp.get("style") || undefined;
  const search = sp.get("search") || undefined;
  const sellerId = sp.get("sellerId") || undefined;
  const maxPrice = sp.get("maxPrice");

  const where: Prisma.ProductWhereInput = {};
  if (category) where.category = category;
  if (style) where.style = style;
  if (sellerId) where.sellerId = sellerId;
  if (maxPrice) where.price = { lte: Number(maxPrice) };
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    include: { seller: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    products.map((p) => ({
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
    }))
  );
}
