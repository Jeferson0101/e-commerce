"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, productSchema } from "@/lib/validations/commerce";
import { prisma } from "@/lib/prisma";

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    slug: formData.get("slug"),
    namePt: formData.get("namePt"),
    nameEn: formData.get("nameEn"),
    descriptionPt: formData.get("descriptionPt"),
    descriptionEn: formData.get("descriptionEn"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    weightGrams: formData.get("weightGrams"),
    lengthCm: formData.get("lengthCm"),
    widthCm: formData.get("widthCm"),
    heightCm: formData.get("heightCm"),
    categoryId: formData.get("categoryId"),
    isActive: formData.get("isActive") === "on",
    imageUrl: formData.get("imageUrl"),
  });

  if (!parsed.success) return;

  const data = parsed.data;
  const product = await prisma.product.upsert({
    where: { slug: data.slug },
    update: {
      name: { "pt-BR": data.namePt, en: data.nameEn ?? data.namePt },
      description: {
        "pt-BR": data.descriptionPt ?? "",
        en: data.descriptionEn ?? data.descriptionPt ?? "",
      },
      price: data.price,
      stock: data.stock,
      weightGrams: data.weightGrams,
      lengthCm: data.lengthCm,
      widthCm: data.widthCm,
      heightCm: data.heightCm,
      categoryId: data.categoryId || null,
      isActive: data.isActive ?? true,
    },
    create: {
      slug: data.slug,
      name: { "pt-BR": data.namePt, en: data.nameEn ?? data.namePt },
      description: {
        "pt-BR": data.descriptionPt ?? "",
        en: data.descriptionEn ?? data.descriptionPt ?? "",
      },
      price: data.price,
      stock: data.stock,
      weightGrams: data.weightGrams,
      lengthCm: data.lengthCm,
      widthCm: data.widthCm,
      heightCm: data.heightCm,
      categoryId: data.categoryId || null,
      isActive: data.isActive ?? true,
      images: data.imageUrl
        ? { create: [{ url: data.imageUrl, sortOrder: 0 }] }
        : undefined,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    slug: formData.get("slug"),
    namePt: formData.get("namePt"),
    nameEn: formData.get("nameEn"),
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) return;

  await prisma.category.upsert({
    where: { slug: parsed.data.slug },
    update: {
      name: { "pt-BR": parsed.data.namePt, en: parsed.data.nameEn ?? parsed.data.namePt },
      sortOrder: parsed.data.sortOrder,
    },
    create: {
      slug: parsed.data.slug,
      name: { "pt-BR": parsed.data.namePt, en: parsed.data.nameEn ?? parsed.data.namePt },
      sortOrder: parsed.data.sortOrder,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/");
}

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId"));
  const status = String(formData.get("status")) as OrderStatus;
  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  revalidatePath("/admin/orders");
}
