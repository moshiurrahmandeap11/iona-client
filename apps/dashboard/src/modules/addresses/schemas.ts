import { isValidBdPhone, normalizeBdPhone } from "@iona/utils";
import { z } from "zod";

export const BD_DIVISIONS = [
  "Mymensingh",
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
] as const;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "লেবেল লিখুন").max(40),
  recipient_name: z.string().trim().min(2, "প্রাপকের নাম লিখুন").max(120),
  phone: z
    .string()
    .trim()
    .min(1, "মোবাইল নম্বর দিন")
    .refine((val) => isValidBdPhone(normalizeBdPhone(val)), {
      message: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
    }),
  division: z.string().trim().min(1, "বিভাগ নির্বাচন করুন").max(60),
  district: z.string().trim().min(1, "জেলা লিখুন").max(60),
  area: z.string().trim().min(1, "এলাকা / উপজেলা লিখুন").max(80),
  address_line: z.string().trim().min(5, "সম্পূর্ণ ঠিকানা লিখুন").max(300),
  landmark: z.string().trim().max(150).optional(),
  is_default: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
