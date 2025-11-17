import { StyleSheet } from "@react-pdf/renderer";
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

export const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: "Helvetica",
  },
  quote: {
    marginBottom: 30,
    borderBottom: "2 solid #000",
    paddingBottom: 15,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 10,
  },
  quoteId: {
    fontSize: 10,
    color: "#666",
    textAlign: "right",
    marginTop: -40,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
  },
  clientInfo: {
    fontSize: 11,
    lineHeight: 1.5,
  },
  clientName: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: "row",
    gap: 30,
    marginBottom: 20,
    fontSize: 11,
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottom: "1 solid #000",
    paddingBottom: 8,
    marginBottom: 8,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1 solid #ccc",
    paddingVertical: 8,
  },
  colDescription: {
    width: "45%",
  },
  colQty: {
    width: "15%",
    textAlign: "right",
  },
  colPrice: {
    width: "20%",
    textAlign: "right",
  },
  colTotal: {
    width: "20%",
    textAlign: "right",
  },
  itemType: {
    fontWeight: "bold",
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 10,
    color: "#666",
  },
  summary: {
    marginTop: 20,
    marginLeft: "auto",
    width: "40%",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    fontSize: 11,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTop: "1 solid #000",
    fontWeight: "bold",
    fontSize: 14,
  },
  terms: {
    marginTop: 30,
    fontSize: 10,
  },
  termsTitle: {
    fontWeight: "bold",
    marginBottom: 8,
  },
  termsList: {
    marginLeft: 15,
    lineHeight: 1.5,
  },
});
