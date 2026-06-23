"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function AddToCartButton({
  productId,
  quantity = 1,
  disabled,
}: {
  productId: string;
  quantity?: number;
  disabled?: boolean;
}) {
  const t = useTranslations("common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);

  return (
    <Button
      className="flex-1"
      disabled={disabled || pending}
      onClick={() => {
        startTransition(async () => {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId, quantity }),
          });
          setAdded(true);
          router.refresh();
        });
      }}
    >
      {added ? t("viewCart") : t("addToCart")}
    </Button>
  );
}
