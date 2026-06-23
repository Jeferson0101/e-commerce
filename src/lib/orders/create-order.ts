import { OrderStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CartItemView } from "@/lib/cart";
import type { CheckoutInput } from "@/lib/validations/commerce";

export async function createOrderWithStock(params: {
  userId?: string | null;
  input: CheckoutInput;
  items: CartItemView[];
  subtotal: number;
}) {
  return prisma.$transaction(async (tx) => {
    for (const item of params.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product || !product.isActive || product.stock < item.quantity) {
        throw new Error("INSUFFICIENT_STOCK");
      }
    }

    for (const item of params.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    const order = await tx.order.create({
      data: {
        userId: params.userId ?? null,
        email: params.input.email.toLowerCase(),
        shippingMethod: params.input.shippingMethod,
        shippingDays: params.input.shippingDays,
        shippingName: params.input.shippingName,
        shippingPhone: params.input.shippingPhone,
        shippingAddress: {
          street: params.input.street,
          number: params.input.number,
          complement: params.input.complement,
          district: params.input.district,
          city: params.input.city,
          state: params.input.state,
          zipCode: params.input.zipCode,
          country: "BR",
        },
        subtotal: params.subtotal,
        shippingCost: params.input.shippingCost,
        total: params.subtotal + params.input.shippingCost,
        currency: "BRL",
        status: OrderStatus.PENDING_PAYMENT,
        items: {
          create: params.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
          })),
        },
      },
      include: { items: true },
    });

    if (params.userId) {
      await tx.cartItem.deleteMany({ where: { userId: params.userId } });
    }

    return order;
  });
}

export async function markOrderPaid(orderId: string, paymentId?: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: OrderStatus.PAID,
      paymentId,
    },
  });
}

export async function cancelOrderAndRestoreStock(orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.status !== OrderStatus.PENDING_PAYMENT) return order;

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
}

export type ShippingAddressJson = {
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

export function getShippingAddress(order: {
  shippingAddress: Prisma.JsonValue;
}): ShippingAddressJson {
  return order.shippingAddress as ShippingAddressJson;
}
