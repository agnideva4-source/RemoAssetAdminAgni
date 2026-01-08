import { Path, Svg, Text, View } from "@react-pdf/renderer";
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

      <Text style={[globalStyles.headersText, { marginTop: 50 }]}>
        Why Companies Choose Remoasset
      </Text>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          marginTop: 20,
        }}
      >
        <View style={{ marginRight: 10 }}>
          <Svg width="20px" height="20px" viewBox="0 0 24 24" fill="none">
            <Path
              d="M13 2L4.09344 12.6879C3.74463 13.1064 3.57023 13.3157 3.56756 13.4925C3.56524 13.6461 3.63372 13.7923 3.75324 13.8889C3.89073 14 4.16316 14 4.70802 14H12L11 22L19.9065 11.3121C20.2553 10.8936 20.4297 10.6843 20.4324 10.5075C20.4347 10.3539 20.3663 10.2077 20.2467 10.1111C20.1092 10 19.8368 10 19.292 10H12L13 2Z"
              stroke="#ea6e35"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="#FFF"
            />
          </Svg>
        </View>

        <View>
          <Text style={introductionStyles.iconText}>
            Fast & Reliable Deployment
          </Text>
          <Text style={introductionStyles.iconTextDescription}>
            Devices prepared, configured, and delivered within 1-5 working days,
            globally.
          </Text>
        </View>
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          marginTop: 25,
        }}
      >
        <View style={{ marginRight: 10 }}>
          <Svg
            fill="#ea6e35"
            width="20px"
            height="20px"
            viewBox="0 0 35 35"
            data-name="Layer 2"
            id="Layer_2"
          >
            <Path d="M17.5,34.44A3.07,3.07,0,0,1,15.89,34L9.82,30.45A14.79,14.79,0,0,1,2.25,17.7V8A3.2,3.2,0,0,1,4.34,5L16.4.57a3.2,3.2,0,0,1,2.2,0L30.66,5a3.2,3.2,0,0,1,2.09,3V17.7a14.79,14.79,0,0,1-7.57,12.75L19.11,34A3.07,3.07,0,0,1,17.5,34.44Zm0-31.56a.67.67,0,0,0-.24,0L5.2,7.33A.69.69,0,0,0,4.75,8V17.7a12.3,12.3,0,0,0,6.33,10.59l6.07,3.56a.73.73,0,0,0,.7,0l6.07-3.56h0A12.3,12.3,0,0,0,30.25,17.7V8a.69.69,0,0,0-.45-.65L17.74,2.92A.67.67,0,0,0,17.5,2.88Z" />
            <Path d="M16.4,22.35a1.3,1.3,0,0,1-.81-.29l-4.27-3.6a1.25,1.25,0,0,1,1.61-1.92l3.35,2.82L22,13.06a1.25,1.25,0,0,1,1.86,1.68l-6.48,7.2A1.27,1.27,0,0,1,16.4,22.35Z" />
          </Svg>
        </View>

        <View>
          <Text style={introductionStyles.iconText}>
            Secure, Standardised IT Workflows
          </Text>
          <Text style={introductionStyles.iconTextDescription}>
            MDM, device tracking, data wiping, and structured offboarding built
            into every deployment.
          </Text>
        </View>
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          marginTop: 25,
        }}
      >
        <View style={{ marginRight: 10 }}>
          <Svg
            width="20px"
            height="20px"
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
        </View>

        <View>
          <Text style={introductionStyles.iconText}>
            Full Lifecycle Support
          </Text>
          <Text style={introductionStyles.iconTextDescription}>
            Onboarding, offboarding, repairs, replacements, logistics, and
            compliance handled end-to-end.
          </Text>
        </View>
      </View>

      <View
        style={{
          marginTop: 50,
          paddingBottom: 30,
          borderTopWidth: 1,
          borderTopColor: "#0000",
          borderBottomWidth: 1,
          borderBottomColor: "#0000",
        }}
      >
        <Text style={[globalStyles.headersText, { marginTop: 20 }]}>
          What We Offer
        </Text>

        <View>
          <Text style={{ marginTop: 10 }}>
            • Laptop leasing for all teams: operations, sales, engineering &
            leadership
          </Text>

          <Text style={{ marginTop: 10 }}>
            • Short-term & long-term rental options
          </Text>

          <Text style={{ marginTop: 10 }}>• OS + app pre-configuration</Text>

          <Text style={{ marginTop: 10 }}>
            • Optional MDM enrollment & monitoring
          </Text>

          <Text style={{ marginTop: 10 }}>
            • Doorstep delivery & reverse pickup
          </Text>

          <Text style={{ marginTop: 10 }}>• IT asset tracking & reporting</Text>

          <Text style={{ marginTop: 10 }}>
            • Secure data wiping with certificate
          </Text>

          <Text style={{ marginTop: 10 }}>
            • Comprehensive asset lifecycle management
          </Text>
        </View>
      </View>
    </View>
  );
}
