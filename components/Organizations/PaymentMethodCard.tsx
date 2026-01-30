"use client";

import { Badge } from "@/components/ui/badge";
import type { PaymentMethod } from "@/lib/api/payment-methods";
import { getPaymentMethodIcon } from "@/lib/utils/paymentMethod";

interface PaymentMethodCardProps {
  paymentMethod: PaymentMethod;
}

function getLast4Digits(cardNumber?: string): string {
  if (!cardNumber) return "0000";
  const cleaned = cardNumber.replace(/\s/g, "");
  return cleaned.slice(-4);
}

function formatCardNumberDisplay(cardNumber?: string): {
  masked: string;
  last4: string;
} {
  if (!cardNumber) return { masked: "**** **** ****", last4: "****" };
  const last4 = getLast4Digits(cardNumber);
  return { masked: "**** **** ****", last4 };
}

function formatExpiryDate(month?: string, year?: string): string {
  if (!month || !year) return "MM/YY";
  const formattedMonth = month.padStart(2, "0");
  const formattedYear = year.length === 4 ? year.slice(-2) : year;
  return `${formattedMonth}/${formattedYear}`;
}

export function PaymentMethodCard({ paymentMethod }: PaymentMethodCardProps) {
  const cardNumber = formatCardNumberDisplay(paymentMethod.cardNumber);
  const expiryDate = formatExpiryDate(
    paymentMethod.expiryMonth,
    paymentMethod.expiryYear
  );

  const cardHolderName = paymentMethod.cardHolderName || "CARD HOLDER";
  const hasCardHolderName = !!paymentMethod.cardHolderName;

  return (
    <div className="relative h-full w-full max-w-sm">
      <div
        className="relative bg-dark-text-inverse rounded-xl p-6 text-white shadow-lg min-h-[180px] flex flex-col justify-between h-60"
      >
        {/* Card Top Section */}
        <div className="flex justify-between items-start mb-8">
          <div className="w-12 h-6 bg-white/20 rounded backdrop-blur-sm flex items-center justify-center">
            {getPaymentMethodIcon(
              paymentMethod.type,
              paymentMethod.cardBrand
            )}
          </div>
          {paymentMethod.isPrimary && (
            <Badge className="bg-primary-orange h-8 text-white rounded-[10px] hover:bg-primary-orange/90">Primary</Badge>
          )}
        </div>

        {/* Card Number */}
        <div className="mb-6">
          <p className="text-white/80 text-xs mb-2 font-medium tracking-wider">
            CARD NUMBER
          </p>
          <p className="text-white text-2xl font-mono tracking-wider font-semibold">
            <span>{cardNumber.masked}</span>{" "}
            <span className="text-primary-orange/80">{cardNumber.last4}</span>
          </p>
        </div>

        {/* Card Bottom Section */}
        <div className="flex justify-between items-end">
          <div>
            <p className="text-white/80 text-xs mb-1 font-medium tracking-wider">
              CARDHOLDER NAME
            </p>
            <p
              className={`text-base font-semibold uppercase tracking-wide ${
                hasCardHolderName ? "text-white" : "text-white/50 italic"
              }`}
            >
              {cardHolderName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/80 text-xs mb-1 font-medium tracking-wider">
              EXPIRES
            </p>
            <p className="text-white text-base font-semibold tracking-wide">
              {expiryDate}
            </p>
          </div>
        </div>

        {/* Card Type Badge */}
        <div className="absolute top-1/2 -translate-y-1/2 right-4">
          <span className="text-white/60 text-xs font-medium uppercase">
            {paymentMethod.type === "credit_card" ? "Credit" : "Debit"}
          </span>
        </div>
      </div>
    </div>
  );
}
