import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type React from "react";
import type { QuoteFormValues } from "./quoteFormSchema";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: "Helvetica",
  },
  header: {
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

interface QuotePDFDocumentProps {
  data: QuoteFormValues;
  quoteId?: string;
}

export const QuotePDFDocument: React.FC<QuotePDFDocumentProps> = ({
  data,
  quoteId = "(Draft)",
}) => {
  // Calculate totals
  const lineItems = data.lineItems || [];
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = item.qty ?? 0;
    const price = item.pricePerUnit ?? 0;
    return sum + qty * price;
  }, 0);
  const tax = data.tax ?? 0;
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  // Format date
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Quote</Text>
          <View style={styles.quoteId}>
            <Text>QUOTE ID: {quoteId}</Text>
          </View>
        </View>

        {/* Quote For Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quote For:</Text>
          <View style={styles.clientInfo}>
            <Text style={styles.clientName}>
              {data.clientName || "Client Name"}
            </Text>
            {data.organizationName && <Text>{data.organizationName}</Text>}
            {data.emailAddress && <Text>{data.emailAddress}</Text>}
            {data.contactNumber && <Text>{data.contactNumber}</Text>}
            {(data.address || data.cityState || data.country) && (
              <View style={{ marginTop: 4 }}>
                {data.address && <Text>{data.address}</Text>}
                {(data.cityState || data.country) && (
                  <Text>
                    {[data.cityState, data.country].filter(Boolean).join(", ")}
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>

        {/* Date and Validity */}
        <View style={styles.dateRow}>
          <Text>
            <Text style={{ fontWeight: "bold" }}>Date: </Text>
            {currentDate}
          </Text>
          <Text>
            <Text style={{ fontWeight: "bold" }}>Valid For: </Text>
            {data.quoteValidity || "15 Days"}
          </Text>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDescription}>Item Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Unit Price</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>
          {lineItems.length > 0 ? (
            lineItems.map((item, index) => {
              const qty = item.qty ?? 0;
              const price = item.pricePerUnit ?? 0;
              const itemTotal = qty * price;
              const itemKey = `${item.type}-${index}-${qty}-${price}`;
              return (
                <View key={itemKey} style={styles.tableRow}>
                  <View style={styles.colDescription}>
                    <Text style={styles.itemType}>{item.type || "Item"}</Text>
                    {item.description && (
                      <Text style={styles.itemDescription}>
                        {item.description}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.colQty}>{qty}</Text>
                  <Text style={styles.colPrice}>{formatCurrency(price)}</Text>
                  <Text style={styles.colTotal}>
                    {formatCurrency(itemTotal)}
                  </Text>
                </View>
              );
            })
          ) : (
            <View style={styles.tableRow}>
              <Text style={styles.colDescription}>No items added.</Text>
            </View>
          )}
        </View>

        {/* Summary Section */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text>Subtotal</Text>
            <Text>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text>Tax ({tax}%)</Text>
            <Text>{formatCurrency(taxAmount)}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text>Grand Total</Text>
            <Text>{formatCurrency(grandTotal)}</Text>
          </View>
        </View>

        {/* Terms & Conditions */}
        <View style={styles.terms}>
          <Text style={styles.termsTitle}>Terms & Conditions</Text>
          <View style={styles.termsList}>
            <Text>
              1. All devices must be in good working and cosmetic condition.
            </Text>
            <Text>2. Quote is valid for 15 days from the date of issue.</Text>
            <Text>
              3. Payment will be processed after successful device verification.
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};
