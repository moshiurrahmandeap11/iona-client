import { z } from "zod";

export const reviewFormSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "কমপক্ষে ১ স্টার দিন")
    .max(5, "সর্বোচ্চ ৫ স্টার দেওয়া যাবে"),
  title: z.string().trim().max(120, "শিরোনাম ১২০ অক্ষরের মধ্যে রাখুন").optional(),
  comment: z
    .string()
    .trim()
    .min(3, "অন্তত ৩ অক্ষরের মন্তব্য লিখুন")
    .max(1500, "মন্তব্য ১৫০০ অক্ষরের মধ্যে রাখুন"),
});

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;
