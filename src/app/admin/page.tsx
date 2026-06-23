import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [ordersCount, productsCount, lowStock] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
  ]);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Pedidos</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{ordersCount}</CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Produtos</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{productsCount}</CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Estoque baixo</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{lowStock}</CardContent>
      </Card>
    </div>
  );
}
