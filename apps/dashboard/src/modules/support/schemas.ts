import { z } from "zod";

export const createSupportThreadSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "বিষয় কমপক্ষে ৩ অক্ষরের হতে হবে")
    .max(150, "বিষয় ১৫০ অক্ষরের মধ্যে রাখুন"),
  order_number: z.string().trim().max(40).optional(),
  message: z
    .string()
    .trim()
    .min(5, "আপনার সমস্যা বা প্রশ্ন বিস্তারিত লিখুন")
    .max(2000, "বার্তা ২০০০ অক্ষরের মধ্যে রাখুন"),
});

export type CreateSupportThreadValues = z.infer<typeof createSupportThreadSchema>;

export const sendSupportMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "বার্তা লিখুন")
    .max(2000, "বার্তা ২০০০ অক্ষরের মধ্যে রাখুন"),
});

export type SendSupportMessageValues = z.infer<typeof sendSupportMessageSchema>;
