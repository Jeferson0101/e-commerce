import { MercadoPagoConfig, Preference } from "mercadopago";
import type { CheckoutInput } from "@/lib/validations/commerce";
import type { CartItemView } from "@/lib/cart";

function getClient() {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN is not configured");
  }
  return new MercadoPagoConfig({ accessToken });
}

export async function createCheckoutPreference(params: {
  orderId: string;
  locale: string;
  items: CartItemView[];
  shippingCost: number;
  customerEmail: string;
}) {
  const client = getClient();
  const preference = new Preference(client);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const mpItems = params.items.map((item) => ({
    id: item.productId,
    title: typeof item.name === "object" ? JSON.stringify(item.name) : String(item.name),
    quantity: item.quantity,
    unit_price: item.price,
    currency_id: item.currency,
  }));

  if (params.shippingCost > 0) {
    mpItems.push({
      id: "shipping",
      title: "Frete",
      quantity: 1,
      unit_price: params.shippingCost,
      currency_id: "BRL",
    });
  }

  const response = await preference.create({
    body: {
      items: mpItems,
      payer: { email: params.customerEmail },
      external_reference: params.orderId,
      back_urls: {
        success: `${baseUrl}/${params.locale}/order/${params.orderId}`,
        failure: `${baseUrl}/${params.locale}/checkout?failed=1`,
        pending: `${baseUrl}/${params.locale}/order/${params.orderId}`,
      },
      auto_return: "approved",
      notification_url: `${baseUrl}/api/webhooks/mercadopago`,
    },
  });

  return response;
}

export type CheckoutInputForOrder = CheckoutInput;
