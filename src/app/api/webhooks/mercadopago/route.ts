import { NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/orders/create-order";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.type === "payment" && body.data?.id) {
      const paymentId = String(body.data.id);

      // In production, verify payment details with Mercado Pago API using the access token.
      const order = await prisma.order.findFirst({
        where: { paymentId },
      });

      if (order) {
        await markOrderPaid(order.id, paymentId);
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
