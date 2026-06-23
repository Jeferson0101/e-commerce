"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { toast } from "sonner";

type WishlistButtonProps = {
  productId: string;
  initialInWishlist?: boolean;
};

export function WishlistButton({
  productId,
  initialInWishlist = false,
}: WishlistButtonProps) {
  const t = useTranslations("common");
  const { data: session } = useSession();
  const [inWishlist, setInWishlist] = useState(initialInWishlist);
  const [loading, setLoading] = useState(false);

  if (!session?.user) {
    return (
      <Button variant="outline" size="icon" asChild>
        <Link href="/login" aria-label={t("wishlist")}>
          <Heart className="size-4" />
        </Link>
      </Button>
    );
  }

  async function toggleWishlist() {
    setLoading(true);
    try {
      const response = await fetch("/api/wishlist", {
        method: inWishlist ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) throw new Error("Failed");

      setInWishlist(!inWishlist);
      toast.success(inWishlist ? t("removedFromWishlist") : t("addedToWishlist"));
    } catch {
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t("wishlist")}
      disabled={loading}
      onClick={toggleWishlist}
    >
      <Heart className={`size-4 ${inWishlist ? "fill-current text-red-500" : ""}`} />
    </Button>
  );
}
