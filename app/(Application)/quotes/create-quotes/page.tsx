import QuoteInvoice from "@/components/Quotes/CreateQuotes/CreateQuotesComponents/QuoteInvoice";
import { Roboto } from "next/font/google";

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export default function CreateQuotes() {
  return (
    <div>
      <h1 className={`${roboto.className} text-xl font-semibold`}>
        Create New Quote
      </h1>

      <div className="flex justify-between items-start gap-4">

        <QuoteInvoice />
      </div>
    </div>
  );
}
