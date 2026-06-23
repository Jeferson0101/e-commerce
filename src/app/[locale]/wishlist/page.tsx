import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/routing";
import { formatCurrency, getLocalizedText, type Locale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { AddToCartButton } from "@/components/product/add-to-cart-button";

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("wishlist");
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground">{t("loginRequired")}</p>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
  });

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground">{t("empty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <div className="grid gap-4">
        {items.map(({ product }) => (
          <Card key={product.id}>
            <CardContent className="flex gap-4 p-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-muted">
                {product.images[0] ? (
                  <Image
                    src={product.images[0].url}
                    alt=""
                    fill
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <Link href={`/products/${product.slug}`} className="font-medium">
                    {getLocalizedText(product.name, locale)}
                  </Link>
                  <p>{formatCurrency(Number(product.price), product.currency, locale)}</p>
                </div>
                <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
