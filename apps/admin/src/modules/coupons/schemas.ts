import { z } from "zod";

export const couponFormSchema = z.object({
  code: z.string().trim().min(2, "কুপন কোড দিন").max(40),
  title: z.string().trim().min(1, "English title is required"),
  title_bn: z.string().trim().min(1, "বাংলা শিরোনাম দিন"),
  description: z.string().optional(),
  discount_type: z.enum(["percentage", "fixed", "free_delivery"]),
  discount_value: z.string().trim().min(1, "ছাড়ের মান দিন"),
  max_discount_taka: z.string().optional(),
  min_order_taka: z.string().optional(),
  usage_limit_total: z.string().optional(),
  usage_limit_per_user: z.string().optional(),
  applies_to: z.enum(["all", "categories", "products"]),
  starts_at: z.string().min(1, "শুরুর তারিখ দিন"),
  expires_at: z.string().min(1, "মেয়াদের তারিখ দিন"),
  is_active: z.boolean(),
});

export type CouponFormValues = z.infer<typeof couponFormSchema>;
