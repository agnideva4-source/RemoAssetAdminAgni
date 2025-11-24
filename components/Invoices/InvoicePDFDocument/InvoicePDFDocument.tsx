import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type { Invoice } from "@/lib/api/invoices";
import { invoiceStyles } from "./InvoicePDFstyles";

interface InvoicePDFDocumentProps {
  invoice: Invoice;
}

// Format date helper
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Format currency helper
const formatCurrency = (amount: number, currency: string = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format number helper
const formatNumber = (amount: number) => {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const InvoicePDFDocument = ({ invoice }: InvoicePDFDocumentProps) => {
  return (
    <Document>
      <Page size="A4" style={invoiceStyles.page}>
        {/* Header Section */}
        <View style={invoiceStyles.header}>
          <View style={invoiceStyles.headerTop}>
            <View>
              <Text style={invoiceStyles.title}>Proforma Invoice</Text>
            </View>
            <View style={invoiceStyles.invoiceInfo}>
              <Text style={invoiceStyles.label}>Invoice No.</Text>
              <Text style={invoiceStyles.value}>{invoice.invoiceNumber}</Text>
              <Text style={invoiceStyles.label}>Reference No.</Text>
              <Text style={invoiceStyles.referenceNumber}>
                {invoice.referenceNumber || "-"}
              </Text>
            </View>
          </View>

          {/* Billed To & Dates */}
          <View style={invoiceStyles.billedToSection}>
            <View style={invoiceStyles.billedTo}>
              <Text style={invoiceStyles.label}>Billed To:</Text>
              <Text style={invoiceStyles.value}>{invoice.customerName}</Text>
              <Text style={invoiceStyles.label}>{invoice.customerEmail}</Text>
            </View>
            <View style={invoiceStyles.dates}>
              <View style={{ marginBottom: 12 }}>
                <Text style={invoiceStyles.label}>Issued on</Text>
                <Text style={invoiceStyles.value}>
                  {formatDate(invoice.issuedDate)}
                </Text>
              </View>
              <View>
                <Text style={invoiceStyles.label}>Payment Due</Text>
                <Text style={invoiceStyles.value}>
                  {formatDate(invoice.paymentDueDate)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Device Details Section */}
        {invoice.items && invoice.items.length > 0 && (
          <View style={invoiceStyles.deviceDetailsSection}>
            <Text style={invoiceStyles.deviceDetailsTitle}>
              Device Details
            </Text>
            {invoice.items.map((item, index) => (
              <View key={index} style={invoiceStyles.deviceCard}>
                <View style={invoiceStyles.deviceCardContent}>
                  {/* Device Image */}
                  {item.image && (
                    <Image
                      src={item.image}
                      style={invoiceStyles.deviceImage}
                    />
                  )}

                  {/* Device Information */}
                  <View style={invoiceStyles.deviceInfo}>
                    <Text style={invoiceStyles.deviceName}>
                      {item.name}
                    </Text>
                    {(item.brand || item.ram) && (
                      <Text style={invoiceStyles.deviceBrandRam}>
                        {[item.brand, item.ram].filter(Boolean).join(" • ")}
                      </Text>
                    )}

                    {/* Specifications */}
                    {(item.processor ||
                      item.ram ||
                      item.storage ||
                      item.diskSpace ||
                      item.screenSize ||
                      item.displaySize) && (
                      <View style={invoiceStyles.deviceSpecs}>
                        {item.processor && (
                          <Text style={invoiceStyles.deviceSpec}>
                            <Text style={invoiceStyles.deviceSpecLabel}>
                              Processor:
                            </Text>{" "}
                            {item.processor}
                          </Text>
                        )}
                        {item.ram && (
                          <Text style={invoiceStyles.deviceSpec}>
                            <Text style={invoiceStyles.deviceSpecLabel}>
                              RAM:
                            </Text>{" "}
                            {item.ram}
                          </Text>
                        )}
                        {(item.storage || item.diskSpace) && (
                          <Text style={invoiceStyles.deviceSpec}>
                            <Text style={invoiceStyles.deviceSpecLabel}>
                              Storage:
                            </Text>{" "}
                            {item.storage || item.diskSpace}
                          </Text>
                        )}
                        {(item.screenSize || item.displaySize) && (
                          <Text style={invoiceStyles.deviceSpec}>
                            <Text style={invoiceStyles.deviceSpecLabel}>
                              Screen:
                            </Text>{" "}
                            {item.screenSize || item.displaySize}"
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Description */}
                    {item.description && (
                      <Text style={invoiceStyles.deviceDescription}>
                        {item.description}
                      </Text>
                    )}
                  </View>

                  {/* Quantity */}
                  <View>
                    <Text style={invoiceStyles.deviceQuantity}>
                      Qty: {item.quantity || 1}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Items Table */}
        <View style={invoiceStyles.table}>
          <View style={invoiceStyles.tableHeader}>
            <View style={invoiceStyles.colDescription}>
              <Text style={invoiceStyles.tableHeaderText}>Description</Text>
            </View>
            <View style={invoiceStyles.colQty}>
              <Text style={invoiceStyles.tableHeaderText}>Qty</Text>
            </View>
          </View>

          {invoice.items.map((item, index) => (
            <View key={index} style={invoiceStyles.tableRow}>
              <View style={invoiceStyles.colDescription}>
                <Text style={invoiceStyles.tableCell}>{item.name}</Text>
              </View>
              <View style={invoiceStyles.colQty}>
                <Text style={invoiceStyles.tableCell}>{item.quantity}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={invoiceStyles.totals}>
          <View style={invoiceStyles.totalsBox}>
            <View style={invoiceStyles.totalRow}>
              <Text>Subtotal</Text>
              <Text style={invoiceStyles.totalValue}>
                {formatNumber(invoice.subtotal)}
              </Text>
            </View>
            <View style={invoiceStyles.totalRow}>
              <Text>Vat (8%)</Text>
              <Text style={invoiceStyles.totalValue}>
                {formatNumber(invoice.vat)}
              </Text>
            </View>
            <View style={invoiceStyles.totalRowLast}>
              <Text style={invoiceStyles.totalLabel}>
                Total ({invoice.currency})
              </Text>
              <Text style={invoiceStyles.totalAmount}>
                {formatNumber(invoice.total)}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={invoiceStyles.footer}>
          {/* Company Info */}
          <View style={invoiceStyles.companyInfo}>
            <Image
              src="/logo.png"
              style={invoiceStyles.logo}
            />
            <Text style={invoiceStyles.companyName}>Remoasset</Text>
          </View>

          {/* Addresses */}
          <View style={invoiceStyles.addresses}>
            <View style={invoiceStyles.addressColumn}>
              <Text style={invoiceStyles.addressTitle}>India Office</Text>
              <Text style={invoiceStyles.addressText}>
                1A UR Nagar Extension,{`\n`}
                Annanagar, Chennai 600050
              </Text>
            </View>
            <View style={invoiceStyles.addressColumn}>
              <Text style={invoiceStyles.addressTitle}>US Office</Text>
              <Text style={invoiceStyles.addressText}>
                3281, 701 Tillery Street Unit 12,{`\n`}
                Austin, TX, Travis, US, 78702
              </Text>
            </View>
            <View style={invoiceStyles.addressColumn}>
              <Text style={invoiceStyles.notesTitle}>Additional Notes</Text>
              <Text style={invoiceStyles.notesText}>
                For payment-related inquiries or additional details, please
                contact us at support@remoassets.com
              </Text>
            </View>
          </View>

          {/* Payment Instructions */}
          <View style={invoiceStyles.paymentInstructions}>
            <Text style={invoiceStyles.paymentTitle}>Payment Instructions</Text>
            <Text style={invoiceStyles.paymentText}>
              Voluptas nisi aut. Est uritan dolore molestias porro praesentium.
              Tempore recusandae voluptatem necessitatibus corporis inventore
              neque magnam ut.
            </Text>
            <View style={invoiceStyles.paymentIds}>
              <View>
                <Text style={invoiceStyles.paymentIdLabel}>[ID#1 Label]</Text>
                <Text style={invoiceStyles.paymentIdValue}>123456789-123</Text>
              </View>
              <View>
                <Text style={invoiceStyles.paymentIdLabel}>[ID#2 Label]</Text>
                <Text style={invoiceStyles.paymentIdValue}>
                  ABC-0987654321
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

