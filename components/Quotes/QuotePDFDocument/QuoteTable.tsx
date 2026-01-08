import { Text, View } from "@react-pdf/renderer";
import type { QuoteFormValues } from "./quoteFormSchema";
import QuoteOurProcess from "./QuoteOurProcess";
import { globalStyles, quoteStyles } from "./QuotePDFstyles";

export default function QuoteTable({
  data,
  quoteId,
  startIndex = 0,
  endIndex,
  showSummary = false,
}: {
  data: QuoteFormValues;
  quoteId: string;
  startIndex?: number;
  endIndex?: number;
  showSummary?: boolean;
}) {
  // Helper function to sanitize numbers (convert Infinity/NaN to 0)
  const sanitizeNumber = (value: number | null | undefined): number => {
    if (value == null) return 0;
    if (typeof value !== "number") return 0;
    if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
    return value;
  };

  // Safe division to prevent Infinity
  const safeDivide = (numerator: number, denominator: number): number => {
    const safeNum = sanitizeNumber(numerator);
    const safeDen = sanitizeNumber(denominator);
    if (safeDen === 0) return 0;
    const result = safeNum / safeDen;
    return sanitizeNumber(result);
  };

  // Calculate totals with robust error handling
  const lineItems = data.lineItems || [];
  const subtotal = lineItems.reduce((sum, item) => {
    const qty = sanitizeNumber(item.qty);
    const price = sanitizeNumber(item.pricePerUnit);
    const itemTotal = sanitizeNumber(qty * price);
    const newSum = sanitizeNumber(sum + itemTotal);
    return newSum;
  }, 0);

  const tax = sanitizeNumber(data.tax);
  const taxAmount = sanitizeNumber(safeDivide(subtotal * tax, 100));
  const grandTotal = sanitizeNumber(subtotal + taxAmount);

  // Get paginated line items
  const paginatedLineItems =
    endIndex !== undefined
      ? lineItems.slice(startIndex, endIndex)
      : lineItems.slice(startIndex);

  const formatCurrency = (amount: number) => {
    const safeAmount = sanitizeNumber(amount);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(safeAmount);
  };

  // Use the same format as the actual quoteDate display (en-GB: DD Mon YYYY)
  const currentDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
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
          <Text style={{ marginRight: 30 }}>
            <Text style={{ fontWeight: "bold" }}>Quoted Date: </Text>
            {data.quoteDate
              ? new Date(data.quoteDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : currentDate}
          </Text>
          <Text>
            <Text style={{ fontWeight: "bold" }}>Valid Until: </Text>
            {data.quoteValidity
              ? new Date(data.quoteValidity).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Not set"}
          </Text>
        </View>

        <View style={quoteStyles.table}>
          <View style={quoteStyles.tableHeader}>
            <Text style={quoteStyles.colSNo}>S.No</Text>
            <Text style={quoteStyles.colDescription}>Item Description</Text>
            <Text style={quoteStyles.colCountry}>Country</Text>
            <Text style={quoteStyles.colQty}>Qty</Text>
            <Text style={quoteStyles.colPrice}>Unit Price</Text>
            <Text style={quoteStyles.colTotal}>Total</Text>
          </View>
          {paginatedLineItems.length > 0 ? (
            paginatedLineItems.map((item, relativeIndex) => {
              const qty = sanitizeNumber(item.qty);
              const price = sanitizeNumber(item.pricePerUnit);
              const itemTotal = sanitizeNumber(qty * price);
              const serialNumber = startIndex + relativeIndex + 1;
              const itemKey = `${item.type}-${
                startIndex + relativeIndex
              }-${qty}-${price}-${item.country || ""}`;
              return (
                <View key={itemKey} style={quoteStyles.tableRow}>
                  <Text style={quoteStyles.colSNo}>{serialNumber}</Text>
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
                  <Text style={quoteStyles.colCountry}>
                    {item.country || "-"}
                  </Text>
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
              <Text style={quoteStyles.colSNo}></Text>
              <Text style={quoteStyles.colDescription}>No items added.</Text>
            </View>
          )}
        </View>

        {showSummary && (
          <View style={quoteStyles.summary}>
            <View style={quoteStyles.summaryRow}>
              <Text>Subtotal</Text>
              <Text>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={quoteStyles.summaryRow}>
              <Text>Tax ({sanitizeNumber(tax)}%)</Text>
              <Text>{formatCurrency(taxAmount)}</Text>
            </View>
            <View style={quoteStyles.grandTotal}>
              <Text>Grand Total</Text>
              <Text>{formatCurrency(grandTotal)}</Text>
            </View>
          </View>
        )}

        {/* Description/Notes Section - only show on last page */}
        {showSummary && data.description && (
          <View
            style={{
              marginTop: 20,
              paddingTop: 20,
              borderTopWidth: 1,
              borderTopColor: "#ccc",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "bold",
                marginBottom: 8,
                color: "#30282b",
              }}
            >
              Description/Notes
            </Text>
            <Text
              style={{
                fontSize: 11,
                color: "#30282b",
                lineHeight: 1.5,
              }}
            >
              {data.description}
            </Text>
          </View>
        )}
      </View>

      {showSummary && <QuoteOurProcess />}
    </View>
  );
}
