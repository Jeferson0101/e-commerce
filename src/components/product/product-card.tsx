import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/routing";
import { formatCurrency, getLocalizedText, type Locale } from "@/lib/locale";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { WishlistButton } from "@/components/product/wishlist-button";

type ProductCardProps = {
  locale: Locale;
  product: {
    id: string;
    slug: string;
    name: unknown;
    price: number | string;
    currency: string;
    stock: number;
    imageUrl?: string;
  };
};

export async function ProductCard({ locale, product }: ProductCardProps) {
  const t = await getTranslations("common");
  const name = getLocalizedText(product.name, locale);
  const price = formatCurrency(Number(product.price), product.currency, locale);

  return (
    <Card className="overflow-hidden">
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-[4/3] bg-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 280px"
            />
          ) : null}
        </div>
      </Link>
      <CardHeader className="gap-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2 text-base">
            <Link href={`/products/${product.slug}`}>{name}</Link>
          </CardTitle>
          <Badge variant={product.stock > 0 ? "secondary" : "destructive"}>
            {product.stock > 0 ? t("inStock") : t("outOfStock")}
          </Badge>
        </div>
        <p className="text-lg font-semibold">{price}</p>
      </CardHeader>
      <CardFooter className="flex gap-2">
        <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
        <WishlistButton productId={product.id} />
      </CardFooter>
    </Card>
  );
}

export function CategoryPill({
  locale,
  slug,
  name,
  active = false,
}: {
  locale: Locale;
  slug: string;
  name: unknown;
  active?: boolean;
}) {
  return (
    <Link href={`/categories/${slug}`}>
      <Badge variant={active ? "default" : "outline"}>
        {getLocalizedText(name, locale)}
      </Badge>
    </Link>
  );
}

export function OrderSummary({
  locale,
  subtotal,
  shipping,
  total,
}: {
  locale: Locale;
  subtotal: number;
  shipping: number;
  total: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="size-4" />
          Resumo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal, "BRL", locale)}</span>
        </div>
        <div className="flex justify-between">
          <span>Frete</span>
          <span>{formatCurrency(shipping, "BRL", locale)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Total</span>
          <span>{formatCurrency(total, "BRL", locale)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
