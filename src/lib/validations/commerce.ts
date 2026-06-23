import { z } from "zod";

export const shippingAddressSchema = z.object({
  email: z.string().email(),
  shippingName: z.string().min(2),
  shippingPhone: z.string().optional(),
  street: z.string().min(2),
  number: z.string().min(1),
  complement: z.string().optional(),
  district: z.string().min(2),
  city: z.string().min(2),
  state: z.string().length(2),
  zipCode: z.string().regex(/^\d{5}-?\d{3}$/),
});

export const checkoutSchema = shippingAddressSchema.extend({
  shippingMethod: z.enum(["PAC", "SEDEX"]),
  shippingCost: z.number().nonnegative(),
  shippingDays: z.number().int().positive(),
});

export const cartMutationSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(0).max(99),
});

export const registerSchema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const productSchema = z.object({
  slug: z.string().min(2),
  namePt: z.string().min(2),
  nameEn: z.string().optional(),
  descriptionPt: z.string().optional(),
  descriptionEn: z.string().optional(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().nonnegative(),
  weightGrams: z.coerce.number().int().positive(),
  lengthCm: z.coerce.number().positive(),
  widthCm: z.coerce.number().positive(),
  heightCm: z.coerce.number().positive(),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const categorySchema = z.object({
  slug: z.string().min(2),
  namePt: z.string().min(2),
  nameEn: z.string().optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
