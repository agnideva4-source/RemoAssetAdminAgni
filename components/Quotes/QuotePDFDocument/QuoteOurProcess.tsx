import { Path, G, Svg, Text, View } from "@react-pdf/renderer";
import { globalStyles, ourProcessStyles } from "./quoteFormSchema";

export default function QuoteOurProcess() {
  return (
    <View style={ourProcessStyles.ourProcessHeader}>
      <Text style={globalStyles.headersText}>Our Process</Text>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 20,
          marginTop: 50,
        }}
      >
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
            justifyContent: "center",
            width: "50%",
          }}
        >
          <Svg
            fill="#ea6e35"
            height="30px"
            width="30px"
            id="XMLID_230_"
            viewBox="0 0 24 24"
          >
            <G>
              <G>
                <Path d="M12,24C5.9,24,1,19.1,1,13C1,7.3,5.4,2.6,11,2V0h1c4.1,0,7.9,1.9,10.4,5.2L23,6l-1.6,1.2C22.4,9,23,10.9,23,13 C23,19.1,18.1,24,12,24z M11,4.1C6.5,4.6,3,8.4,3,13c0,5,4,9,9,9s9-4,9-9c0-1.6-0.4-3.2-1.2-4.6L11,15V4.1z M13,2v9l7.2-5.4 C18.3,3.6,15.7,2.3,13,2z" />
              </G>
            </G>
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Requirement Analysis
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            We understand your team size, device needs, and budget.
          </Text>
        </View>

        <View
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
            justifyContent: "center",
            width: "50%",
          }}
        >
          <Svg
            fill="#ea6e35"
            height="30px"
            width="30px"
            id="XMLID_230_"
            viewBox="0 0 24 24"
          >
            <G>
              <G>
                <Path d="M12,24C5.9,24,1,19.1,1,13C1,7.3,5.4,2.6,11,2V0h1c4.1,0,7.9,1.9,10.4,5.2L23,6l-1.6,1.2C22.4,9,23,10.9,23,13 C23,19.1,18.1,24,12,24z M11,4.1C6.5,4.6,3,8.4,3,13c0,5,4,9,9,9s9-4,9-9c0-1.6-0.4-3.2-1.2-4.6L11,15V4.1z M13,2v9l7.2-5.4 C18.3,3.6,15.7,2.3,13,2z" />
              </G>
            </G>
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Requirement Analysis
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            We understand your team size, device needs, and budget.
          </Text>
        </View>
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 20,
          marginTop: 50,
        }}
      >
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
            justifyContent: "center",
            width: "50%",
          }}
        >
          <Svg
            fill="#ea6e35"
            height="30px"
            width="30px"
            id="XMLID_230_"
            viewBox="0 0 24 24"
          >
            <G>
              <G>
                <Path d="M12,24C5.9,24,1,19.1,1,13C1,7.3,5.4,2.6,11,2V0h1c4.1,0,7.9,1.9,10.4,5.2L23,6l-1.6,1.2C22.4,9,23,10.9,23,13 C23,19.1,18.1,24,12,24z M11,4.1C6.5,4.6,3,8.4,3,13c0,5,4,9,9,9s9-4,9-9c0-1.6-0.4-3.2-1.2-4.6L11,15V4.1z M13,2v9l7.2-5.4 C18.3,3.6,15.7,2.3,13,2z" />
              </G>
            </G>
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Requirement Analysis
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            We understand your team size, device needs, and budget.
          </Text>
        </View>

        <View
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
            justifyContent: "center",
            width: "50%",
          }}
        >
          <Svg
            fill="#ea6e35"
            height="30px"
            width="30px"
            id="XMLID_230_"
            viewBox="0 0 24 24"
          >
            <G>
              <G>
                <Path d="M12,24C5.9,24,1,19.1,1,13C1,7.3,5.4,2.6,11,2V0h1c4.1,0,7.9,1.9,10.4,5.2L23,6l-1.6,1.2C22.4,9,23,10.9,23,13 C23,19.1,18.1,24,12,24z M11,4.1C6.5,4.6,3,8.4,3,13c0,5,4,9,9,9s9-4,9-9c0-1.6-0.4-3.2-1.2-4.6L11,15V4.1z M13,2v9l7.2-5.4 C18.3,3.6,15.7,2.3,13,2z" />
              </G>
            </G>
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Requirement Analysis
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            We understand your team size, device needs, and budget.
          </Text>
        </View>
      </View>
    </View>
  );
}
