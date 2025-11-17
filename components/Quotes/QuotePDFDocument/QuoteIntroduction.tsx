import { Text, View } from "@react-pdf/renderer";
import { globalStyles, introductionStyles } from "./quoteFormSchema";

export default function QuoteIntroduction() {
  return (
    <View style={introductionStyles.introductionHeader}>
      <Text style={globalStyles.headersText}>Introduction</Text>

      <Text style={introductionStyles.introductionHeaderTextDescription}>
        At Remoasset, we help growing companies equip their teams with secure,
        ready-to-deploy laptops without the operational hassles of procurement,
        logistics, or IT lifecycle management.
      </Text>

      <Text style={introductionStyles.introductionHeaderTextDescription}>
        Thank you for considering us as your device leasing partner. Our goal is
        simple: make your IT operations smoother, faster, and more reliable.
      </Text>

      <Text style={[globalStyles.headersText, { marginTop: 20 }]}>
        Why Companies Choose Remoasset
      </Text>
    </View>
  );
}
