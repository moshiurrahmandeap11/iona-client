import { isValidBdPhone } from "@iona/utils";
import { z } from "zod";

export const checkoutFormSchema = z.object({
  customer_name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে"),
  customer_phone: z
    .string()
    .trim()
    .refine((val) => isValidBdPhone(val), "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)"),
  customer_email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল লিখুন")
    .optional()
    .or(z.literal("")),
  division: z.string().trim().min(1, "বিভাগ নির্বাচন করুন"),
  district: z.string().trim().min(1, "জেলা নির্বাচন করুন"),
  area: z.string().trim().min(2, "এলাকা / থানার নাম লিখুন"),
  address_line: z.string().trim().min(5, "পূর্ণ ঠিকানা লিখুন"),
  landmark: z.string().trim().optional().or(z.literal("")),
  shipping_zone_id: z.string().trim().min(1, "ডেলিভারি জোন নির্বাচন করুন"),
  payment_method: z.enum(["cod_with_advance", "bkash_full"]),
  bkash_sender_number: z.string().trim().optional().or(z.literal("")),
  bkash_trx_id: z.string().trim().optional().or(z.literal("")),
  customer_note: z.string().trim().max(500).optional().or(z.literal("")),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
