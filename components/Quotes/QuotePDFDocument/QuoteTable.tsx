import { Text, View } from "@react-pdf/renderer";
import { type QuoteFormValues } from "./quoteFormSchema";
import QuoteOurProcess from "./QuoteOurProcess";
import { globalStyles, quoteStyles } from "./QuotePDFstyles";

export default function QuoteTable({
  data,
  quoteId,
}: {
  data: QuoteFormValues;
  quoteId: string;
}) {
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  return (
    <View style={quoteStyles.header}>
      <Text style={globalStyles.headersText}>
        Sample Device & Leasing Table
      </Text>

      <View
        style={{
          backgroundColor: "#fafbff",
          padding: 20,
          borderRadius: 20,
          marginTop: 20,
        }}
      >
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
                    {[data.cityState, data.country].filter(Boolean).join(", ")}
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>

        <View style={quoteStyles.dateRow}>
          <Text>
            <Text style={{ fontWeight: "bold" }}>Date: </Text>
            {data.quoteDate
              ? new Date(data.quoteDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : currentDate}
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
      </View>

      <QuoteOurProcess />
    </View>
  );
}
