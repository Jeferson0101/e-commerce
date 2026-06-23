import { notFound } from "next/navigation";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/product/product-card";
import { CategoryPill } from "@/components/product/product-card";
import { prisma } from "@/lib/prisma";
import { getLocalizedText, type Locale } from "@/lib/locale";

export const revalidate = 300;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("common");

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
  });

  if (!category) notFound();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <CategoryPill locale={locale} slug={category.slug} name={category.name} active />
        <h1 className="text-3xl font-semibold">
          {getLocalizedText(category.name, locale)}
        </h1>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {category.products.map((product) => (
          <ProductCard
            key={product.id}
            locale={locale}
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: Number(product.price),
              currency: product.currency,
              stock: product.stock,
              imageUrl: product.images[0]?.url,
            }}
          />
        ))}
      </div>
      {category.products.length === 0 ? (
        <p className="text-muted-foreground">{t("outOfStock")}</p>
      ) : null}
    </div>
  );
}
