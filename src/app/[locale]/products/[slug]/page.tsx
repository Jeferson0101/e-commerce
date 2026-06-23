import { notFound } from "next/navigation";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { WishlistButton } from "@/components/product/wishlist-button";
import { auth } from "@/lib/auth";
import { formatCurrency, getLocalizedText, type Locale } from "@/lib/locale";
import { prisma } from "@/lib/prisma";

export const revalidate = 120;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "product" });
  const common = await getTranslations({ locale, namespace: "common" });

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
    },
  });

  if (!product) notFound();

  const session = await auth();
  const inWishlist = session?.user?.id
    ? await prisma.wishlistItem.findUnique({
        where: {
          userId_productId: {
            userId: session.user.id,
            productId: product.id,
          },
        },
      })
    : null;

  const name = getLocalizedText(product.name, locale);
  const description = getLocalizedText(product.description, locale);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {product.images[0] ? (
          <Image
            src={product.images[0].url}
            alt={name}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        ) : null}
      </div>
      <div className="space-y-6">
        <div className="space-y-3">
          {product.category ? (
            <Badge variant="outline">
              {getLocalizedText(product.category.name, locale)}
            </Badge>
          ) : null}
          <h1 className="text-3xl font-semibold">{name}</h1>
          <p className="text-2xl font-semibold">
            {formatCurrency(Number(product.price), product.currency, locale)}
          </p>
          <p className="text-sm text-muted-foreground">
            {common("inStock")}: {product.stock}
          </p>
        </div>
        {description ? (
          <p className="leading-7 text-muted-foreground">{description}</p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
          <WishlistButton productId={product.id} initialInWishlist={Boolean(inWishlist)} />
        </div>
      </div>
    </div>
  );
}
