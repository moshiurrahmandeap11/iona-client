import { isValidBdPhone } from "@iona/utils";
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("সঠিক ইমেইল দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "পূর্ণ নাম লিখুন"),
  email: z.string().trim().email("সঠিক ইমেইল দিন"),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || isValidBdPhone(val), "সঠিক বাংলাদেশি মোবাইল নম্বর দিন"),
  password: z.string().min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে"),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("সঠিক ইমেইল দিন"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    new_password: z.string().min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে"),
    confirm_password: z.string().min(8, "পাসওয়ার্ড নিশ্চিত করুন"),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    message: "পাসওয়ার্ড দুটি মেলেনি",
    path: ["confirm_password"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
