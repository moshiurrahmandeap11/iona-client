import { isValidBdPhone, normalizeBdPhone } from "@iona/utils";
import { z } from "zod";

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(120, "নাম ১২০ অক্ষরের মধ্যে রাখুন"),
  phone: z
    .string()
    .trim()
    .refine((val) => val === "" || isValidBdPhone(normalizeBdPhone(val)), {
      message: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
    }),
  avatar_url: z
    .string()
    .trim()
    .refine((val) => val === "" || /^https?:\/\/.+/i.test(val), {
      message: "সঠিক https:// ইমেজ লিংক দিন",
    }),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
