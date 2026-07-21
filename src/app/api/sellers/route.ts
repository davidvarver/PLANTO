import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const sellers = await prisma.seller.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(
    sellers.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      productCount: s._count.products,
    }))
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, payoutRef } = body ?? {};
  if (!name || !email) {
    return NextResponse.json(
      { error: "Nombre y email son obligatorios" },
      { status: 400 }
    );
  }
  const existing = await prisma.seller.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(existing);
  }
  const seller = await prisma.seller.create({
    data: { name, email, payoutRef: payoutRef || null },
  });
  return NextResponse.json(seller, { status: 201 });
}
