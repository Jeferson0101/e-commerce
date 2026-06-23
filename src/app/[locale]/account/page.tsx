import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/routing";
import { formatCurrency, type Locale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("account");
  const orderT = await getTranslations("order.status");
  const session = await auth();

  if (!session?.user?.id) {
    redirect(`/${locale}/login`);
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: `/${locale}` });
          }}
        >
          <Button variant="outline" type="submit">
            Sair
          </Button>
        </form>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("orders")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-muted-foreground">Nenhum pedido encontrado.</p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-1 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {t("orderNumber")} #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {orderT(order.status)} • {order.createdAt.toLocaleDateString(locale)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span>{formatCurrency(Number(order.total), order.currency, locale)}</span>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/order/${order.id}`}>Ver</Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
