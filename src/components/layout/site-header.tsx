import { Link } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCartItems, enrichCartItems } from "@/lib/cart";

export async function SiteHeader() {
  const t = await getTranslations("common");
  const nav = await getTranslations("nav");
  const session = await auth();
  const lines = await getCartItems(session?.user?.id);
  const cartItems = await enrichCartItems(lines);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          {t("storeName")}
        </Link>
        <nav className="hidden items-center gap-4 md:flex">
          <Link href="/products" className="text-sm text-muted-foreground hover:text-foreground">
            {nav("catalog")}
          </Link>
          <Link href="/wishlist" className="text-sm text-muted-foreground hover:text-foreground">
            {t("wishlist")}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/wishlist" aria-label={t("wishlist")}>
              <Heart className="size-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="relative" asChild>
            <Link href="/cart" aria-label={nav("cart")}>
              <ShoppingCart className="size-4" />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          </Button>
          {session?.user ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/account">
                <User className="mr-2 size-4" />
                {t("account")}
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">{t("login")}</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
