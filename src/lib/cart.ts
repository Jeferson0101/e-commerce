import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const CART_COOKIE = "guest_cart";

export type CartLine = {
  productId: string;
  quantity: number;
};

export type CartItemView = {
  productId: string;
  quantity: number;
  slug: string;
  name: unknown;
  price: number;
  currency: string;
  stock: number;
  imageUrl?: string;
};

export async function readGuestCart(): Promise<CartLine[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeGuestCart(items: CartLine[]) {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getCartItems(userId?: string | null): Promise<CartLine[]> {
  if (userId) {
    const rows = await prisma.cartItem.findMany({
      where: { userId },
      select: { productId: true, quantity: true },
    });
    return rows;
  }
  return readGuestCart();
}

export async function enrichCartItems(lines: CartLine[]): Promise<CartItemView[]> {
  if (lines.length === 0) return [];

  const products = await prisma.product.findMany({
    where: {
      id: { in: lines.map((line) => line.productId) },
      isActive: true,
    },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });

  const productMap = new Map(products.map((product) => [product.id, product]));

  return lines
    .map((line) => {
      const product = productMap.get(line.productId);
      if (!product) return null;
      return {
        productId: product.id,
        quantity: Math.min(line.quantity, product.stock),
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        currency: product.currency,
        stock: product.stock,
        imageUrl: product.images[0]?.url,
      } satisfies CartItemView;
    })
    .filter(Boolean) as CartItemView[];
}

export function getCartSubtotal(items: CartItemView[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export async function mergeGuestCartIntoUser(userId: string) {
  const guestItems = await readGuestCart();
  if (guestItems.length === 0) return;

  for (const item of guestItems) {
    await prisma.cartItem.upsert({
      where: {
        userId_productId: { userId, productId: item.productId },
      },
      update: {
        quantity: { increment: item.quantity },
      },
      create: {
        userId,
        productId: item.productId,
        quantity: item.quantity,
      },
    });
  }

  await writeGuestCart([]);
}
