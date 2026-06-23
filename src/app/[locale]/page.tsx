import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/product/product-card";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/locale";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">{t("featured")}</h2>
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
      </section>
    </div>
  );
}
