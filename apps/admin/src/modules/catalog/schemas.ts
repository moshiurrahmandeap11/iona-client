import { z } from "zod";

export const categoryFormSchema = z.object({
  parent_id: z.string().optional(),
  name: z.string().trim().min(1, "English name is required"),
  name_bn: z.string().trim().min(1, "বাংলা নাম আবশ্যক"),
  slug: z.string().trim().optional(),
  description: z.string().optional(),
  description_bn: z.string().optional(),
  image_id: z.string().optional(),
  sort_order: z.string().optional(),
  is_active: z.boolean(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const productFormSchema = z.object({
  category_id: z.string().min(1, "ক্যাটাগরি নির্বাচন করুন"),
  name: z.string().trim().min(1, "English name is required"),
  name_bn: z.string().trim().min(1, "বাংলা নাম আবশ্যক"),
  slug: z.string().trim().optional(),
  short_description: z.string().optional(),
  short_description_bn: z.string().optional(),
  description: z.string().optional(),
  description_bn: z.string().optional(),
  material: z.string().optional(),
  material_bn: z.string().optional(),
  care_instructions: z.string().optional(),
  care_instructions_bn: z.string().optional(),
  base_price_taka: z
    .string()
    .trim()
    .min(1, "মূল্য দিন")
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, "মূল্য ০-এর বেশি হতে হবে"),
  compare_at_price_taka: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= 0), "সঠিক মূল্য দিন"),
  status: z.enum(["draft", "active", "archived"]),
  is_featured: z.boolean(),
  tags: z.string().optional(),
  weight_grams: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= 0), "সঠিক ওজন দিন"),
  // Creation-only default variant fields
  sku: z.string().optional(),
  initial_stock: z.string().optional(),
  low_stock_threshold: z.string().optional(),
  allow_backorder: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
