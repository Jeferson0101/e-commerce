import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, getLocalizedText, type Locale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { getShippingAddress } from "@/lib/orders/create-order";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale; id: string }>;
  searchParams: Promise<{ email?: string }>;
}) {
  const { locale, id } = await params;
  const { email } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("order");
  const statusT = await getTranslations("order.status");

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            include: { images: { take: 1 } },
          },
        },
      },
    },
  });

  if (!order || (email && order.email.toLowerCase() !== email.toLowerCase())) {
    notFound();
  }

  const address = getShippingAddress(order);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t("confirmation")}</h1>
        <p className="text-muted-foreground">{t("thankYou")}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pedido #{order.id.slice(0, 8)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{statusT(order.status)}</p>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {getLocalizedText(item.product.name, locale)} x {item.quantity}
                </span>
                <span>
                  {formatCurrency(Number(item.unitPrice) * item.quantity, order.currency, locale)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 text-sm">
            <p>
              {address.street}, {address.number} - {address.city}/{address.state}
            </p>
            <p className="font-semibold">
              Total: {formatCurrency(Number(order.total), order.currency, locale)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
