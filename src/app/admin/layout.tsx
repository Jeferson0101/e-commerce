import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-muted/30">
      {session?.user?.role === "ADMIN" ? (
        <header className="border-b bg-background">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
            <nav className="flex gap-4 text-sm">
              <Link href="/admin">Dashboard</Link>
              <Link href="/admin/products">Products</Link>
              <Link href="/admin/categories">Categories</Link>
              <Link href="/admin/orders">Orders</Link>
            </nav>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <Button variant="outline" size="sm" type="submit">
                Sair
              </Button>
            </form>
          </div>
        </header>
      ) : null}
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
