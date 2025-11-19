import { Image, Text, View } from "@react-pdf/renderer";
import { finalPageStyles, globalStyles } from "./QuotePDFstyles";

export default function FinalPage() {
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
          paddingBottom: 200, // Add padding to prevent content from overlapping footer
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
          Total Devices Required: XX
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Lease Tenure: XX Months
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Monthly Rental: ₹XXX
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          One-Time Setup/Configuration: ₹XXX
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Security/MDM (Optional): ₹XXX
        </Text>
        <Text style={finalPageStyles.headersTextDescription}>
          Total Proposal Value: ₹XXX
        </Text>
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
            bottom: 0,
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
