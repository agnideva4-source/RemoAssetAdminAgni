import { Path, Svg, Text, View } from "@react-pdf/renderer";
import { globalStyles, ourProcessStyles } from "./quoteFormSchema";
import { Path, Svg, Text, View } from "@react-pdf/renderer";
import { globalStyles, ourProcessStyles } from "./QuotePDFstyles";

export default function QuoteOurProcess() {
  return (
    <View style={{ marginTop: 30 }}>
      <Text style={globalStyles.headersText}>Our Process</Text>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          borderBottom: "1px solid #efefef",
          marginTop: 5,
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
            paddingTop: 20,
            paddingBottom: 20,
          }}
        >
          <Svg width="30px" height="30px" viewBox="0 0 16 16" fill="#ea6e35">
            <Path
              fillRule="evenodd"
              d="M10 6H13.9C13.5023 4.04087 11.9591 2.4977 10 2.10002V6ZM10 1.08296C12.5125 1.50448 14.4955 3.4875 14.917 6C14.9716 6.32521 15 6.65929 15 7H9V1C9.34071 1 9.67479 1.0284 10 1.08296ZM7 8.00003L8 9.00003H12.9C12.4367 11.2823 10.4189 13 8 13C5.23858 13 3 10.7614 3 8C3 5.58104 4.71776 3.56329 7 3.10002V8.00003ZM8 14C10.973 14 13.4409 11.8377 13.917 9.00003C13.9716 8.67482 14 8.34074 14 8.00003H8V2C7.65929 2 7.32521 2.0284 7 2.08296C4.16229 2.55904 2 5.027 2 8C2 11.3137 4.68629 14 8 14Z"
            />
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
            borderLeft: "1px solid #efefef",
            paddingTop: 20,
            paddingBottom: 20,
          }}
        >
          <Svg width="30px" height="30px" viewBox="0 0 512 512">
            <Path
              fill="#ea6e35"
              d="M472,232H424V120a24.028,24.028,0,0,0-24-24H40a24.028,24.028,0,0,0-24,24V366a24.028,24.028,0,0,0,24,24H212v50H152v32H304V440H244V390h92v58a24.027,24.027,0,0,0,24,24H472a24.027,24.027,0,0,0,24-24V256A24.027,24.027,0,0,0,472,232ZM336,256V358H48V128H392V232H360A24.027,24.027,0,0,0,336,256ZM464,440H368V264h96Z"
            />
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Device Recommendation & Approval
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            Shortlisted options shared for approval + final quotation.
          </Text>
        </View>
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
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
            paddingTop: 20,
            paddingBottom: 20,
          }}
        >
          <Svg width="30px" height="30px" viewBox="0 0 24 24">
            <Path
              d="M12.12 12.78C12.05 12.77 11.96 12.77 11.88 12.78C10.12 12.72 8.71997 11.28 8.71997 9.50998C8.71997 7.69998 10.18 6.22998 12 6.22998C13.81 6.22998 15.28 7.69998 15.28 9.50998C15.27 11.28 13.88 12.72 12.12 12.78Z"
              stroke="#ea6e35"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M18.74 19.3801C16.96 21.0101 14.6 22.0001 12 22.0001C9.40001 22.0001 7.04001 21.0101 5.26001 19.3801C5.36001 18.4401 5.96001 17.5201 7.03001 16.8001C9.77001 14.9801 14.25 14.9801 16.97 16.8001C18.04 17.5201 18.64 18.4401 18.74 19.3801Z"
              stroke="#ea6e35"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
              stroke="#ea6e35"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Configuration & Deployment
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            Devices are imaged, tested, and dispatched to employee locations.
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
            borderLeft: "1px solid #efefef",
            paddingTop: 20,
            paddingBottom: 20,
          }}
        >
          <Svg
            width="30px"
            height="30px"
            viewBox="0 0 24 24"
            aria-labelledby="supportIconTitle"
            stroke="#ea6e35"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#FFF"
            color="#ea6e35"
          >
            <Path
              d="M18,9 L16,9 C14.8954305,9 14,9.8954305 14,11 L14,13 C14,14.1045695 14.8954305,15 16,15 L16,15 C17.1045695,15 18,14.1045695 18,13 L18,9 C18,4.02943725 13.9705627,0 9,0 C4.02943725,0 0,4.02943725 0,9 L0,13 C1.3527075e-16,14.1045695 0.8954305,15 2,15 L2,15 C3.1045695,15 4,14.1045695 4,13 L4,11 C4,9.8954305 3.1045695,9 2,9 L0,9"
              transform="translate(3 3)"
            />
            <Path d="M21,14 L21,18 C21,20 20.3333333,21 19,21 C17.6666667,21 16,21 14,21" />
          </Svg>
          <Text style={ourProcessStyles.ourProcessHeaderText}>
            Ongoing Support & Lifecycle Management
          </Text>

          <Text style={ourProcessStyles.ourProcessHeaderTextDescription}>
            Helpdesk, repairs, swap devices, retrieval, data wiping, and
            reporting.
          </Text>
        </View>
      </View>
    </View>
  );
}
