import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/lib/auth";
import { enrichCartItems, getCartItems } from "@/lib/cart";
import { CartView } from "@/components/cart/cart-view";
import type { Locale } from "@/lib/locale";

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("cart");
  const session = await auth();
  const lines = await getCartItems(session?.user?.id);
  const items = await enrichCartItems(lines);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <CartView locale={locale} initialItems={items} />
    </div>
  );
}
