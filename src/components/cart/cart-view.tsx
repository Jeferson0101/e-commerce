"use client";

import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/routing";
import { formatCurrency, getLocalizedText, type Locale } from "@/lib/locale";
import type { CartItemView } from "@/lib/cart";

export function CartView({
  locale,
  initialItems,
}: {
  locale: Locale;
  initialItems: CartItemView[];
}) {
  const t = useTranslations("cart");
  const common = useTranslations("common");

  async function updateQuantity(productId: string, quantity: number) {
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    window.location.reload();
  }

  if (initialItems.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">{t("empty")}</p>
        <Button asChild>
          <Link href="/products">{common("continueShopping")}</Link>
        </Button>
      </div>
    );
  }

  const subtotal = initialItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        {initialItems.map((item) => (
          <Card key={item.productId}>
            <CardContent className="flex gap-4 p-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-muted">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt="" fill className="object-cover" />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-3">
                <div>
                  <Link href={`/products/${item.slug}`} className="font-medium">
                    {getLocalizedText(item.name, locale)}
                  </Link>
                  <p>{formatCurrency(item.price, item.currency, locale)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  >
                    <Minus className="size-4" />
                  </Button>
                  <span>{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  >
                    <Plus className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateQuantity(item.productId, 0)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex justify-between text-sm">
            <span>{t("subtotal")}</span>
            <span>{formatCurrency(subtotal, "BRL", locale)}</span>
          </div>
          <Button asChild className="w-full">
            <Link href="/checkout">{common("checkout")}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
