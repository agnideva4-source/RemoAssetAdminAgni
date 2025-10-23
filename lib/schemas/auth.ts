import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z
      .email({ message: "Please enter a valid email address" })
      .refine((val) => !/(gmail|yahoo|outlook|hotmail)\.com$/i.test(val), {
        message: "Please enter your work email address",
      }),
    phone: z
      .string()
      .min(1, "Phone number is required")
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "Phone number must start with country code (e.g., +1 for US, +91 for India)",
      )
      .refine(
        (phone) => {
          if (!phone.startsWith("+")) {
            return false;
          }

          if (!/^\+[1-9]\d{1,14}$/.test(phone)) {
            return false;
          }

          const match = phone.match(/^\+(\d{1,4})(\d*)$/);
          if (!match) {
            return false;
          }

          const countryCodeStr = match[1];
          const numberPart = match[2];
          const countryCode = parseInt(countryCodeStr, 10);

          if (countryCodeStr.length < 1 || countryCodeStr.length > 4) {
            return false;
          }

          if (Number.isNaN(countryCode)) {
            return false;
          }

          if (countryCode === 91 && numberPart.length === 10) {
            return true;
          }

          if (countryCode === 1 && numberPart.length === 10) {
            return true;
          }

          if (numberPart.length >= 6) {
            return true;
          }

          return false;
        },
        {
          message:
            "Please enter a valid international phone number with correct country code",
        },
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    company: z.string().min(1, "Company is required"),
    agreeToTerms: z
      .boolean()
      .refine((val) => val === true, "You must agree to the terms"),
    marketingEmails: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type SignUpFormData = z.infer<typeof signUpSchema>;

export const otpSchema = z.object({
  code: z.string().length(6, "Please enter all 6 digits"),
});

export type OTPFormData = z.infer<typeof otpSchema>;

export const signInSchema = z.object({
  email: z.email({ message: "Please enter a valid email address" }),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;

export const newPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type NewPasswordFormData = z.infer<typeof newPasswordSchema>;
