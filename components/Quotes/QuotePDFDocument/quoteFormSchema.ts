import { Font, StyleSheet } from "@react-pdf/renderer";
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

  // Terms & Conditions
  termsAndConditions: z
    .string()
    .default(
      "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification."
    ),

  // Proposal Summary Fields (Optional)
  leaseTenure: z.string().optional(),
  monthlyRental: z
    .union([
      z.number().nonnegative("Monthly rental must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
  oneTimeSetup: z
    .union([
      z.number().nonnegative("One-time setup must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
  securityMDM: z
    .union([
      z.number().nonnegative("Security/MDM must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
  totalProposalValue: z
    .union([
      z.number().nonnegative("Total proposal value must be non-negative"),
      z.undefined(),
      z.null(),
    ])
    .optional(),
});

// Use z.output to get the output type which includes default values as required
export type QuoteFormValues = z.output<typeof quoteFormSchema>;

Font.register({
  family: "Manrope",
  src: "/fonts/manrope/manrope-regular.otf",
});

Font.register({
  family: "Manrope-Thin",
  src: "/fonts/manrope/manrope-thin.otf",
});

Font.register({
  family: "Manrope-SemiBold",
  src: "/fonts/manrope/manrope-semibold.otf",
});

Font.register({
  family: "Manrope-Regular",
  src: "/fonts/manrope/manrope-regular.otf",
});

Font.register({
  family: "Manrope-Medium",
  src: "/fonts/manrope/manrope-medium.otf",
});

Font.register({
  family: "Manrope-Light",
  src: "/fonts/manrope/manrope-light.otf",
});

Font.register({
  family: "Manrope-ExtraBold",
  src: "/fonts/manrope/manrope-extrabold.otf",
});

Font.register({
  family: "Manrope-Bold",
  src: "/fonts/manrope/manrope-bold.otf",
});

export const globalStyles = StyleSheet.create({
  page: {
    fontSize: 12,
    fontFamily: "Manrope",
  },

  headersText: {
    fontSize: 20,
    fontFamily: "Manrope-SemiBold",
    fontWeight: "bold",
    color: "#ea6e35",
  },
});

export const headerStyles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 35,
    paddingRight: 35,
    backgroundColor: "#30282b",
    height: 841.85,
  },
  logo: {
    width: 217,
    height: 38,
  },
  headerText: {
    fontSize: 40,
    fontFamily: "Manrope-Bold",
    color: "#fff",
  },
  headerBottomText: {
    fontFamily: "Manrope-Bold",
    fontSize: 18,
    color: "#ea6e35",
  },
});

export const introductionStyles = StyleSheet.create({
  introductionHeader: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 35,
    paddingRight: 35,
    height: 841.85,
  },

  introductionHeaderTextDescription: {
    fontSize: 12,
    fontFamily: "Manrope-Light",
    color: "#30282b",
    marginTop: 10,
  },

  iconText: {
    fontFamily: "Manrope-Medium",
    fontSize: 14,
    color: "#30282b",
  },

  iconTextDescription: {
    fontFamily: "Manrope-Medium",
    fontSize: 10,
    color: "#30282b",
    marginTop: 5,
    width: "60%",
  },
});

export const quoteStyles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 35,
    paddingRight: 35,
  },
  quote: {
    marginBottom: 30,
    borderBottom: "2 solid #000",
    paddingBottom: 15,
  },
  title: {
    fontSize: 20,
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
});

export const ourProcessStyles = StyleSheet.create({
  ourProcessHeaderText: {
    fontSize: 10,
    fontFamily: "Manrope-Bold",
    color: "#f59e0b",
    textAlign: "center",
  },
  ourProcessHeaderTextDescription: {
    fontSize: 10,
    fontFamily: "Manrope-Medium",
    color: "#30282b",
    marginTop: 2,
    textAlign: "center",
    width: "75%",
  },
});

export const finalPageStyles = StyleSheet.create({
  finalPageHeader: {
    paddingBottom: 40,
    backgroundColor: "#ffff",
  },
  headersText: {
    fontSize: 10,
    fontFamily: "Manrope-SemiBold",
    fontWeight: "bold",
    color: "#ea6e35",
    marginTop: 30,
  },
  headersTextDescription: {
    fontSize: 10,
    fontFamily: "Manrope-Light",
    color: "#30282b",
    marginTop: 5,
  },
  footerText: {
    fontFamily: "Manrope-Medium",
    fontSize: 12,
    color: "#30282b",
    marginTop: 10,
    width: "95%",
  },
  footer: {
    backgroundColor: "#30282b",
    paddingLeft: 35,
    paddingTop: 20,
    paddingRight: 35,
    paddingBottom: 20,
    marginTop: 50,
  },
  footerLogo: {
    width: 217,
    height: 38,
  },
  footerTextDescription: {
    fontFamily: "Manrope-Medium",
    fontSize: 14,
    color: "#ea6e35",
    marginTop: 10,
  },
  footerTextDescriptionContainer: {
    color: "#fff",
    marginTop: 10,
    fontFamily: "Manrope-Medium",
    fontSize: 10,
    textAlign: "center",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
  },
});
