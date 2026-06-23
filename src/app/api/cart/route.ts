import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cartMutationSchema } from "@/lib/validations/commerce";
import {
  enrichCartItems,
  getCartItems,
  getCartSubtotal,
  readGuestCart,
  writeGuestCart,
} from "@/lib/cart";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const lines = await getCartItems(session?.user?.id);
  const items = await enrichCartItems(lines);
  return NextResponse.json({
    items,
    subtotal: getCartSubtotal(items),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  const body = await request.json();
  const parsed = cartMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId, isActive: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (session?.user?.id) {
    if (parsed.data.quantity === 0) {
      await prisma.cartItem.deleteMany({
        where: {
          userId: session.user.id,
          productId: parsed.data.productId,
        },
      });
    } else {
      await prisma.cartItem.upsert({
        where: {
          userId_productId: {
            userId: session.user.id,
            productId: parsed.data.productId,
          },
        },
        update: { quantity: Math.min(parsed.data.quantity, product.stock) },
        create: {
          userId: session.user.id,
          productId: parsed.data.productId,
          quantity: Math.min(parsed.data.quantity, product.stock),
        },
      });
    }
  } else {
    const guestCart = await readGuestCart();
    const next = guestCart.filter((line) => line.productId !== parsed.data.productId);
    if (parsed.data.quantity > 0) {
      next.push({
        productId: parsed.data.productId,
        quantity: Math.min(parsed.data.quantity, product.stock),
      });
    }
    await writeGuestCart(next);
  }

  const lines = await getCartItems(session?.user?.id);
  const items = await enrichCartItems(lines);
  return NextResponse.json({
    items,
    subtotal: getCartSubtotal(items),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  });
}
