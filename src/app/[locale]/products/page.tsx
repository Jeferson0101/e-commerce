import { notFound } from "next/navigation";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard, CategoryPill } from "@/components/product/product-card";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/locale";

export const revalidate = 300;

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("common");

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">{t("products")}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <CategoryPill
            key={category.id}
            locale={locale}
            slug={category.slug}
            name={category.name}
          />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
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
    </div>
  );
}
