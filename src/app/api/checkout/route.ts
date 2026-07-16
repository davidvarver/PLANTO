import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const COMMISSION_RATE = 0.1; // 10% comisión del marketplace

interface CheckoutItem {
  productId: string;
  quantity: number;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { buyerName, buyerEmail, items } = body ?? {};

  if (!buyerName || !buyerEmail || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { error: "Datos de compra incompletos" },
      { status: 400 }
    );
  }

  const ids = (items as CheckoutItem[]).map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    include: { seller: true },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));

  let total = 0;
  const orderItemsData = [];
  for (const item of items as CheckoutItem[]) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: `Producto ${item.productId} no existe` },
        { status: 400 }
      );
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    total += product.price * qty;
    orderItemsData.push({
      productId: product.id,
      sellerId: product.sellerId,
      sellerName: product.seller.name,
      name: product.name,
      price: product.price,
      quantity: qty,
    });
  }

  const order = await prisma.order.create({
    data: {
      buyerName,
      buyerEmail,
      total,
      status: "pagado",
      items: { create: orderItemsData },
    },
    include: { items: true },
  });

  // Liquidación por vendedor (split payment simulado)
  const bySeller = new Map<string, { sellerName: string; gross: number }>();
  for (const it of order.items) {
    const cur = bySeller.get(it.sellerId) ?? {
      sellerName: it.sellerName,
      gross: 0,
    };
    cur.gross += it.price * it.quantity;
    bySeller.set(it.sellerId, cur);
  }

  const payouts = Array.from(bySeller.entries()).map(([sellerId, v]) => ({
    sellerId,
    sellerName: v.sellerName,
    gross: v.gross,
    commission: Math.round(v.gross * COMMISSION_RATE),
    payout: Math.round(v.gross * (1 - COMMISSION_RATE)),
  }));

  return NextResponse.json(
    {
      orderId: order.id,
      total: order.total,
      commissionRate: COMMISSION_RATE,
      commissionTotal: Math.round(order.total * COMMISSION_RATE),
      payouts,
    },
    { status: 201 }
  );
}
