import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { enrichCartItems, getCartItems } from "@/lib/cart";
import { getShippingQuotes } from "@/lib/shipping/correios";
import { prisma } from "@/lib/prisma";

const quoteSchema = z.object({
  zipCode: z.string().regex(/^\d{5}-?\d{3}$/),
});

export async function POST(request: Request) {
  const session = await auth();
  const body = await request.json();
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid CEP" }, { status: 400 });
  }

  const lines = await getCartItems(session?.user?.id);
  const cartItems = await enrichCartItems(lines);
  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: cartItems.map((item) => item.productId) } },
  });

  const shippingItems = cartItems.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return [];
    return [
      {
        weightGrams: product.weightGrams,
        lengthCm: Number(product.lengthCm),
        widthCm: Number(product.widthCm),
        heightCm: Number(product.heightCm),
        quantity: item.quantity,
      },
    ];
  });

  const options = await getShippingQuotes(parsed.data.zipCode, shippingItems);
  return NextResponse.json({ options });
}
