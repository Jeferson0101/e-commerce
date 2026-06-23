import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/lib/auth";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { enrichCartItems, getCartItems, getCartSubtotal } from "@/lib/cart";
import type { Locale } from "@/lib/locale";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("checkout");
  const session = await auth();
  const lines = await getCartItems(session?.user?.id);
  const items = await enrichCartItems(lines);

  if (items.length === 0) {
    redirect(`/${locale}/cart`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("guestHint")}</p>
      </div>
      <CheckoutForm
        locale={locale}
        items={items}
        subtotal={getCartSubtotal(items)}
        defaultEmail={session?.user?.email}
      />
    </div>
  );
}
