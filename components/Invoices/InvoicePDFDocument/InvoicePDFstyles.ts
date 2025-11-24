import { Font, StyleSheet } from "@react-pdf/renderer";

Font.register({
  family: "Manrope",
  src: "/fonts/manrope/manrope-regular.otf",
});

Font.register({
  family: "Manrope-SemiBold",
  src: "/fonts/manrope/manrope-semibold.otf",
});

Font.register({
  family: "Manrope-Medium",
  src: "/fonts/manrope/manrope-medium.otf",
});

Font.register({
  family: "Manrope-Bold",
  src: "/fonts/manrope/manrope-bold.otf",
});

export const invoiceStyles = StyleSheet.create({
  page: {
    fontSize: 12,
    fontFamily: "Manrope",
    padding: 40,
    backgroundColor: "#ffffff",
  },
  header: {
    backgroundColor: "#FFF5F0",
    padding: 20,
    borderRadius: 8,
    marginBottom: 32,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: "Manrope-Bold",
    color: "#111827",
  },
  invoiceInfo: {
    textAlign: "right",
  },
  label: {
    fontSize: 10,
    color: "#6B7280",
    marginBottom: 4,
  },
  value: {
    fontSize: 12,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
  },
  referenceNumber: {
    fontSize: 12,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginTop: 8,
  },
  billedToSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },
  billedTo: {
    flex: 1,
  },
  dates: {
    textAlign: "right",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginBottom: 12,
  },
  table: {
    marginBottom: 24,
  },
  tableHeader: {
    flexDirection: "row",
    paddingBottom: 12,
    marginBottom: 8,
    borderBottom: "1 solid #E5E7EB",
  },
  tableHeaderText: {
    fontSize: 10,
    color: "#6B7280",
    fontFamily: "Manrope-Medium",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
  },
  colDescription: {
    width: "66%",
  },
  colQty: {
    width: "34%",
    textAlign: "center",
  },
  tableCell: {
    fontSize: 12,
    color: "#111827",
  },
  totals: {
    alignItems: "flex-end",
    marginTop: 24,
    marginBottom: 32,
  },
  totalsBox: {
    backgroundColor: "#E8E9EB",
    borderRadius: 8,
    padding: 20,
    width: 280,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    fontSize: 10,
    color: "#6B7280",
  },
  totalRowLast: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 16,
    borderTop: "1 solid #D1D5DB",
  },
  totalValue: {
    fontSize: 10,
    color: "#111827",
    fontFamily: "Manrope-SemiBold",
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
  },
  totalAmount: {
    fontSize: 20,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
  },
  footer: {
    marginTop: 24,
  },
  companyInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  logo: {
    width: 32,
    height: 32,
  },
  companyName: {
    fontSize: 14,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
  },
  addresses: {
    flexDirection: "row",
    gap: 24,
    marginBottom: 24,
  },
  addressColumn: {
    flex: 1,
  },
  addressTitle: {
    fontSize: 10,
    fontFamily: "Manrope-SemiBold",
    color: "#EA6E35",
    marginBottom: 4,
  },
  addressText: {
    fontSize: 10,
    color: "#6B7280",
    lineHeight: 1.5,
  },
  notesTitle: {
    fontSize: 12,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginBottom: 8,
  },
  notesText: {
    fontSize: 11,
    color: "#6B7280",
    lineHeight: 1.5,
  },
  paymentInstructions: {
    paddingTop: 16,
    borderTop: "1 solid #E5E7EB",
    marginTop: 24,
  },
  paymentTitle: {
    fontSize: 12,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginBottom: 8,
  },
  paymentText: {
    fontSize: 11,
    color: "#6B7280",
    lineHeight: 1.5,
    marginBottom: 16,
  },
  paymentIds: {
    flexDirection: "row",
    gap: 32,
  },
  paymentIdLabel: {
    fontSize: 10,
    color: "#9CA3AF",
  },
  paymentIdValue: {
    fontSize: 12,
    color: "#111827",
  },
  deviceDetailsSection: {
    marginBottom: 24,
  },
  deviceDetailsTitle: {
    fontSize: 18,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginBottom: 12,
  },
  deviceCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    border: "1 solid #E5E7EB",
  },
  deviceCardContent: {
    flexDirection: "row",
    gap: 12,
  },
  deviceImage: {
    width: 64,
    height: 64,
    objectFit: "contain",
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontFamily: "Manrope-SemiBold",
    color: "#111827",
    marginBottom: 4,
  },
  deviceBrandRam: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 8,
  },
  deviceSpecs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 8,
  },
  deviceSpec: {
    fontSize: 10,
    color: "#6B7280",
  },
  deviceSpecLabel: {
    fontFamily: "Manrope-SemiBold",
  },
  deviceDescription: {
    fontSize: 10,
    color: "#6B7280",
    fontStyle: "italic",
    marginTop: 8,
  },
  deviceQuantity: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "right",
  },
});

