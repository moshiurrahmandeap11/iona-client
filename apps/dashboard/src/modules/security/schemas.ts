import { z } from "zod";

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
    new_password: z
      .string()
      .min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
      .max(128, "পাসওয়ার্ড খুব বড়"),
    confirm_password: z.string().min(1, "নতুন পাসওয়ার্ডটি আবার লিখুন"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    path: ["confirm_password"],
    message: "নতুন পাসওয়ার্ড দুটি মেলেনি",
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
