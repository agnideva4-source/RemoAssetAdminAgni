import { Image, Text, View } from "@react-pdf/renderer";
import type { QuoteFormValues } from "./quoteFormSchema";
import { finalPageStyles, globalStyles } from "./QuotePDFstyles";

interface FinalPageProps {
  data: QuoteFormValues;
}

export default function FinalPage({ data }: FinalPageProps) {
  // Helper function to sanitize numbers
  const sanitizeNumber = (value: number | null | undefined): number => {
    if (value == null) return 0;
    if (typeof value !== "number") return 0;
    if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
    return value;
  };

  // Calculate total devices from line items with sanitization
  const totalDevices = (data.lineItems || []).reduce((sum, item) => {
    const qty = sanitizeNumber(item.qty);
    const newSum = sanitizeNumber(sum + qty);
    return newSum;
  }, 0);

  // Format currency - use USD format
  const formatCurrency = (amount: number) => {
    const safeAmount = sanitizeNumber(amount);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  };
  return (
    <View
      style={[
        finalPageStyles.finalPageHeader,
        {
          position: "relative",
          minHeight: "100%",
        },
      ]}
    >
      <View
        style={{
          paddingLeft: 35,
          paddingRight: 35,
        }}
      >
        <Text style={globalStyles.headersText}>Why Trust Us</Text>

        <Text style={finalPageStyles.headersText}>
          Centralized Visibility That Eliminated Operational Chaos
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Remoasset brought order to our distributed IT setup. The dashboard,
          automation, and tracking have saved us incredible time, effort, and
          cost.
        </Text>

        <Text style={finalPageStyles.headersText}>
          Automation & Insights That Strengthen Every IT Decision
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Remoasset brought order to our distributed IT setup. The dashboard,
          automation, and tracking have saved us incredible time, effort, and
          cost.
        </Text>

        <Text style={finalPageStyles.headersText}>
          Effortless IT Asset Management for Distributed Teams
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          From delivery to recovery, everything stays tracked and secure. It's
          reliable, smooth, and perfect for remote-first teams.
        </Text>

        <Text style={finalPageStyles.headersText}>
          Seamless Onboarding & Offboarding for Remote Workforces
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Earlier, HR struggled with logistics. With Remoasset,
          onboarding/offboarding is fully streamlined and worry-free.
        </Text>
      </View>

      <View
        style={[
          finalPageStyles.headersText,
          {
            paddingLeft: 35,
            paddingRight: 35,
          },
        ]}
      >
        <Text style={globalStyles.headersText}>Proposal Summary</Text>

        <Text style={finalPageStyles.headersTextDescription}>
          Total Devices Required: {totalDevices}
        </Text>
        {data.leaseTenure && (
          <Text style={finalPageStyles.headersTextDescription}>
            Lease Tenure: {data.leaseTenure} Months
          </Text>
        )}
        {data.monthlyRental != null && (
          <Text style={finalPageStyles.headersTextDescription}>
            Monthly Rental: {formatCurrency(data.monthlyRental)}
          </Text>
        )}
        {data.oneTimeSetup != null && (
          <Text style={finalPageStyles.headersTextDescription}>
            One-Time Setup/Configuration: {formatCurrency(data.oneTimeSetup)}
          </Text>
        )}
        {data.securityMDM != null && (
          <Text style={finalPageStyles.headersTextDescription}>
            Security/MDM (Optional): {formatCurrency(data.securityMDM)}
          </Text>
        )}
        {data.totalProposalValue != null && (
          <Text style={finalPageStyles.headersTextDescription}>
            Total Proposal Value: {formatCurrency(data.totalProposalValue)}
          </Text>
        )}
      </View>

      <Text
        style={[
          finalPageStyles.footerText,
          {
            paddingLeft: 35,
            paddingRight: 35,
          },
        ]}
      >
        We'd be happy to support your team with a seamless, secure, and scalable
        device leasing solution. Feel free to share the final configurations or
        any changes, we'll take care of the rest.
      </Text>

      <View
        style={[
          finalPageStyles.footer,
          {
            position: "absolute",
            bottom: 40,
            left: 0,
            right: 0,
            width: "100%",
          },
        ]}
      >
        <Image src={"/logo.png"} style={finalPageStyles.footerLogo} />

        <Text style={finalPageStyles.footerTextDescription}>
          Device Leasing & IT Asset Management for Modern Teams
        </Text>

        <View style={finalPageStyles.footerTextDescriptionContainer}>
          <Text>remoasset.com</Text>
          <Text>info@remoasset.com </Text>
          <Text>+91 96296 39628 </Text>
          <View>
            <Text>Desk No-VIII, 1&1A, UR Nagar, Anna Nagar Extn, Padi,</Text>
            <Text>Abmbattor, Tiruvallur - 60050.</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
