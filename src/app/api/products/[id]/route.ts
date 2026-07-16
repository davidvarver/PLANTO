import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const p = await prisma.product.findUnique({
    where: { id: params.id },
    include: { seller: true },
  });
  if (!p) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json({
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
  });
}
