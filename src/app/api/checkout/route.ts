import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations/commerce";
import {
  enrichCartItems,
  getCartItems,
  getCartSubtotal,
  writeGuestCart,
} from "@/lib/cart";
import { createOrderWithStock } from "@/lib/orders/create-order";
import { createCheckoutPreference } from "@/lib/mercadopago";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const lines = await getCartItems(session?.user?.id);
    const items = await enrichCartItems(lines);
    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const subtotal = getCartSubtotal(items);
    const order = await createOrderWithStock({
      userId: session?.user?.id,
      input: parsed.data,
      items,
      subtotal,
    });

    if (!session?.user?.id) {
      await writeGuestCart([]);
    }

    let initPoint: string | undefined;
    try {
      const preference = await createCheckoutPreference({
        orderId: order.id,
        locale: body.locale ?? "pt-BR",
        items,
        shippingCost: parsed.data.shippingCost,
        customerEmail: parsed.data.email,
      });
      initPoint = preference.init_point ?? preference.sandbox_init_point;
      if (preference.id) {
        await import("@/lib/prisma").then(({ prisma }) =>
          prisma.order.update({
            where: { id: order.id },
            data: { paymentId: String(preference.id) },
          }),
        );
      }
    } catch {
      // Allow local dev without Mercado Pago — order stays pending.
    }

    return NextResponse.json({
      orderId: order.id,
      initPoint,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json({ error: "Insufficient stock" }, { status: 409 });
    }
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
