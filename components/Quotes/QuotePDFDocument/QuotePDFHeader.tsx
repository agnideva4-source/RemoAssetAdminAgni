import { Image, Text, View } from "@react-pdf/renderer";
import { type QuoteFormValues } from "./quoteFormSchema";
import { headerStyles } from "./QuotePDFstyles";

export default function QuotePDFHeader({ data }: { data: QuoteFormValues }) {
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });

  return (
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
          <Text style={[headerStyles.headerBottomText, { color: "#EA6E35" }]}>
            DATE:
          </Text>
          <Text style={[headerStyles.headerBottomText, { color: "#FFF" }]}>
            {data.quoteDate
              ? new Date(data.quoteDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : currentDate}
          </Text>
        </View>

        <View>
          <Text style={[headerStyles.headerBottomText, { color: "#EA6E35" }]}>
            PREPARED FOR:
          </Text>
          <Text
            style={[
              headerStyles.headerBottomText,
              { color: "#FFF", textTransform: "capitalize" },
            ]}
          >
            {data.clientName || "-"}
          </Text>
        </View>
      </View>
    </View>
  );
}
