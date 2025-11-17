import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type React from "react";
import {
  globalStyles,
  headerStyles,
  quoteStyles,
  type QuoteFormValues,
} from "./quoteFormSchema";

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
      <Page size="A4" style={globalStyles.page}>
        <View style={headerStyles.header}>
          <View>
            <Image src={"/logo.png"} style={headerStyles.logo} />
          </View>

          <View>
            <Text style={[headerStyles.headerText, { marginTop: 100 }]}>
              Smart Device Leasing & IT
            </Text>

            <Text style={[headerStyles.headerText, { marginTop: 10 }]}>
              Lifecycle Solutions for
            </Text>

            <Text style={[headerStyles.headerText, { marginTop: 10 }]}>
              Fast-Growing Teams
            </Text>
          </View>

          <View
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginTop: 400,
            }}
          >
            <View>
              <Text
                style={[headerStyles.headerBottomText, { color: "#EA6E35" }]}
              >
                DATE:
              </Text>
              <Text style={[headerStyles.headerBottomText, { color: "#FFF" }]}>
                DD/MM/YYYY
              </Text>
            </View>

            <View>
              <Text
                style={[headerStyles.headerBottomText, { color: "#EA6E35" }]}
              >
                PREPARED FOR:
              </Text>
              <Text style={[headerStyles.headerBottomText, { color: "#FFF" }]}>
                {data.clientName || "-"}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ backgroundColor: "#f0f0f0" }}>
          <View style={quoteStyles.quote}>
            <Text style={quoteStyles.title}>Quote</Text>
            <View style={quoteStyles.quoteId}>
              <Text>QUOTE ID: {quoteId}</Text>
            </View>
          </View>

          <View style={quoteStyles.section}>
            <Text style={quoteStyles.sectionTitle}>Quote For:</Text>
            <View style={quoteStyles.clientInfo}>
              <Text style={quoteStyles.clientName}>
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
                      {[data.cityState, data.country]
                        .filter(Boolean)
                        .join(", ")}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>

          <View style={quoteStyles.dateRow}>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Date: </Text>
              {currentDate}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Valid For: </Text>
              {data.quoteValidity || "15 Days"}
            </Text>
          </View>

          <View style={quoteStyles.table}>
            <View style={quoteStyles.tableHeader}>
              <Text style={quoteStyles.colDescription}>Item Description</Text>
              <Text style={quoteStyles.colQty}>Qty</Text>
              <Text style={quoteStyles.colPrice}>Unit Price</Text>
              <Text style={quoteStyles.colTotal}>Total</Text>
            </View>
            {lineItems.length > 0 ? (
              lineItems.map((item, index) => {
                const qty = item.qty ?? 0;
                const price = item.pricePerUnit ?? 0;
                const itemTotal = qty * price;
                const itemKey = `${item.type}-${index}-${qty}-${price}`;
                return (
                  <View key={itemKey} style={quoteStyles.tableRow}>
                    <View style={quoteStyles.colDescription}>
                      <Text style={quoteStyles.itemType}>
                        {item.type || "Item"}
                      </Text>
                      {item.description && (
                        <Text style={quoteStyles.itemDescription}>
                          {item.description}
                        </Text>
                      )}
                    </View>
                    <Text style={quoteStyles.colQty}>{qty}</Text>
                    <Text style={quoteStyles.colPrice}>
                      {formatCurrency(price)}
                    </Text>
                    <Text style={quoteStyles.colTotal}>
                      {formatCurrency(itemTotal)}
                    </Text>
                  </View>
                );
              })
            ) : (
              <View style={quoteStyles.tableRow}>
                <Text style={quoteStyles.colDescription}>No items added.</Text>
              </View>
            )}
          </View>

          <View style={quoteStyles.summary}>
            <View style={quoteStyles.summaryRow}>
              <Text>Subtotal</Text>
              <Text>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={quoteStyles.summaryRow}>
              <Text>Tax ({tax}%)</Text>
              <Text>{formatCurrency(taxAmount)}</Text>
            </View>
            <View style={quoteStyles.grandTotal}>
              <Text>Grand Total</Text>
              <Text>{formatCurrency(grandTotal)}</Text>
            </View>
          </View>

          <View style={quoteStyles.terms}>
            <Text style={quoteStyles.termsTitle}>Terms & Conditions</Text>
            <View style={quoteStyles.termsList}>
              <Text>
                1. All devices must be in good working and cosmetic condition.
              </Text>
              <Text>2. Quote is valid for 15 days from the date of issue.</Text>
              <Text>
                3. Payment will be processed after successful device
                verification.
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
