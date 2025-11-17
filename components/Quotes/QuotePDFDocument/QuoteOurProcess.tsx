import { Image, View } from "@react-pdf/renderer";
import { ourProcessStyles } from "./quoteFormSchema";

export default function QuoteOurProcess() {
  return (
    <View style={ourProcessStyles.ourProcessHeader}>
      <Image src={"/Quote/RemoassetQuote.png"} />
    </View>
  );
}
