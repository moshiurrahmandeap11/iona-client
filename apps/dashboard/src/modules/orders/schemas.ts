import { isValidBdPhone, normalizeBdPhone } from "@iona/utils";
import { z } from "zod";

export const cancelOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, "কারণটি ৫০০ অক্ষরের মধ্যে লিখুন")
    .optional(),
});

export type CancelOrderFormValues = z.infer<typeof cancelOrderSchema>;

export const bkashRetrySchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "অর্ডারের মোবাইল নম্বর দিন")
    .refine((val) => isValidBdPhone(normalizeBdPhone(val)), {
      message: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
    }),
  bkash_sender_number: z
    .string()
    .trim()
    .min(1, "যে নম্বর থেকে টাকা পাঠিয়েছেন সেটি দিন")
    .refine((val) => isValidBdPhone(normalizeBdPhone(val)), {
      message: "সঠিক বিকাশ নম্বর দিন (01XXXXXXXXX)",
    }),
  bkash_trx_id: z
    .string()
    .trim()
    .min(6, "সঠিক bKash TrxID দিন (কমপক্ষে ৬ অক্ষর)")
    .max(32, "TrxID খুব বড়"),
});

export type BkashRetryFormValues = z.infer<typeof bkashRetrySchema>;
