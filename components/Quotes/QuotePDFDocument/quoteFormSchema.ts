import { z } from "zod";

// Zod schema for form validation
const lineItemSchema = z.object({
  type: z.string().min(1, "Type is required"),
  description: z.string().optional(),
  qty: z
    .union([
      z.number().nonnegative("Quantity must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
  pricePerUnit: z
    .union([
      z.number().nonnegative("Price must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
});

export const quoteFormSchema = z.object({
  // Client Details
  clientName: z.string().min(1, "Client name is required"),
  emailAddress: z.string().email("Invalid email address"),
  address: z.string().min(1, "Address is required"),
  cityState: z.string().min(1, "City/State is required"),
  organizationName: z.string().min(1, "Organization name is required"),
  contactNumber: z.string().min(1, "Contact number is required"),
  country: z.string().min(1, "Country is required"),

  // Quote Details
  quoteDate: z.string().min(1, "Quote date is required"),
  quoteValidity: z.string().min(1, "Quote validity is required"),
  tax: z
    .union([
      z.number().nonnegative("Tax must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),

  // Line Items
  lineItems: z
    .array(lineItemSchema)
    .min(1, "At least one line item is required"),

  // Description/Notes
  description: z.string().optional(),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;
