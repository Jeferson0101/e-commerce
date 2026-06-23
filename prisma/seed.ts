import { PrismaClient, Role } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin123456";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN, passwordHash },
    create: {
      email: adminEmail,
      name: "Admin",
      role: Role.ADMIN,
      passwordHash,
    },
  });

  const categories = [
    {
      slug: "eletronicos",
      name: { "pt-BR": "Eletrônicos", en: "Electronics" },
      sortOrder: 1,
    },
    {
      slug: "casa",
      name: { "pt-BR": "Casa", en: "Home" },
      sortOrder: 2,
    },
    {
      slug: "acessorios",
      name: { "pt-BR": "Acessórios", en: "Accessories" },
      sortOrder: 3,
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: category,
    });
  }

  const electronics = await prisma.category.findUnique({
    where: { slug: "eletronicos" },
  });

  const products = [
    {
      slug: "fone-bluetooth-pro",
      name: { "pt-BR": "Fone Bluetooth Pro", en: "Bluetooth Pro Headphones" },
      description: {
        "pt-BR": "Fone over-ear com cancelamento de ruído e 30h de bateria.",
        en: "Over-ear headphones with noise cancellation and 30h battery.",
      },
      price: 349.9,
      stock: 25,
      weightGrams: 280,
      lengthCm: 20,
      widthCm: 18,
      heightCm: 8,
      categoryId: electronics?.id,
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
      ],
    },
    {
      slug: "smartwatch-fitness",
      name: { "pt-BR": "Smartwatch Fitness", en: "Fitness Smartwatch" },
      description: {
        "pt-BR": "Monitoramento de saúde, GPS e resistência à água.",
        en: "Health monitoring, GPS and water resistance.",
      },
      price: 599.0,
      stock: 15,
      weightGrams: 120,
      lengthCm: 12,
      widthCm: 10,
      heightCm: 4,
      categoryId: electronics?.id,
      images: [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
      ],
    },
    {
      slug: "carregador-usb-c",
      name: { "pt-BR": "Carregador USB-C 65W", en: "65W USB-C Charger" },
      description: {
        "pt-BR": "Carregamento rápido para notebook e smartphone.",
        en: "Fast charging for laptop and smartphone.",
      },
      price: 189.9,
      stock: 40,
      weightGrams: 180,
      lengthCm: 8,
      widthCm: 8,
      heightCm: 3,
      categoryId: electronics?.id,
      images: [
        "https://images.unsplash.com/photo-1588872656624-aa7a2f2c8c6b?w=800",
      ],
    },
  ];

  for (const product of products) {
    const { images, ...data } = product;
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        description: data.description,
        price: data.price,
        stock: data.stock,
        weightGrams: data.weightGrams,
        lengthCm: data.lengthCm,
        widthCm: data.widthCm,
        heightCm: data.heightCm,
        categoryId: data.categoryId,
        isActive: true,
      },
      create: {
        ...data,
        images: {
          create: images.map((url, index) => ({
            url,
            sortOrder: index,
          })),
        },
      },
    });
  }

  console.log("Seed completed.");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
