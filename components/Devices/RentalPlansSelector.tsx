"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { useState } from "react";
import type { RentalPlanPrices } from "@/lib/interface/devices";

interface RentalPlansSelectorProps {
  selectedPlans: ("3" | "6" | "12" | "24")[];
  errors: Record<string, string>;
  onPlansChange: (plans: ("3" | "6" | "12" | "24")[]) => void;
  rentalPlanPrices?: RentalPlanPrices;
  onPlanPricesChange?: (prices: RentalPlanPrices) => void;
}

export function RentalPlansSelector({
  selectedPlans,
  errors,
  onPlansChange,
  rentalPlanPrices = {},
  onPlanPricesChange,
}: RentalPlansSelectorProps) {
  const [activePriceInput, setActivePriceInput] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>("");

  // When a plan is clicked, show price input (don't add to selectedPlans until price is entered)
  const handlePlanClick = (plan: "3" | "6" | "12" | "24") => {
    const currentPlans = selectedPlans || [];
    
    if (currentPlans.includes(plan)) {
      // If already selected, show price input to edit
      if (activePriceInput !== plan) {
        setActivePriceInput(plan);
        setTempPrice(rentalPlanPrices[plan] || "");
      }
    } else {
      // Show price input first (don't add to selectedPlans yet)
      setActivePriceInput(plan);
      setTempPrice("");
    }
  };

  // Close price input and save - only add to selectedPlans if price is entered
  const handleClosePriceInput = () => {
    if (activePriceInput && tempPrice && onPlanPricesChange) {
      const currentPlans = selectedPlans || [];
      const plan = activePriceInput as "3" | "6" | "12" | "24";
      
      // Save the price
      onPlanPricesChange({
        ...rentalPlanPrices,
        [plan]: tempPrice,
      });
      
      // Add to selectedPlans if not already selected
      if (!currentPlans.includes(plan)) {
        onPlansChange([...currentPlans, plan]);
      }
    }
    setActivePriceInput(null);
    setTempPrice("");
  };

  // Remove a plan
  const handleRemovePlan = (plan: "3" | "6" | "12" | "24", e: React.MouseEvent) => {
    e.stopPropagation();
    const currentPlans = selectedPlans || [];
    onPlansChange(currentPlans.filter((p) => p !== plan));
    
    // Also remove the price for this plan
    if (onPlanPricesChange && rentalPlanPrices[plan]) {
      const newPrices = { ...rentalPlanPrices };
      delete newPrices[plan];
      onPlanPricesChange(newPrices);
    }
    
    if (activePriceInput === plan) {
      setActivePriceInput(null);
      setTempPrice("");
    }
  };

  // Handle price input change
  const handlePriceChange = (value: string) => {
    // Only allow numbers and decimal point
    const cleanValue = value.replace(/[^0-9.]/g, "");
    // Prevent multiple decimal points
    const parts = cleanValue.split(".");
    const formatted = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleanValue;
    setTempPrice(formatted);
  };

  // Handle Enter key to save price
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleClosePriceInput();
    }
  };

  // Handle cancel without saving (clicking outside or pressing Escape)
  const handleCancelInput = () => {
    setActivePriceInput(null);
    setTempPrice("");
  };

  return (
    <div className="space-y-2">
      <Label>
        Rental Plans <span className="text-red-500">*</span>
      </Label>
      <p className="text-xs text-gray-500 mb-2">
        Select rental plan durations and set monthly price for each
      </p>
      <div className="grid grid-cols-4 gap-3">
        {(["3", "6", "12", "24"] as const).map((plan) => {
          const isSelected = selectedPlans?.includes(plan) || false;
          const planPrice = rentalPlanPrices[plan];
          const isInputActive = activePriceInput === plan;
          // Plan is only visually active if it has a price entered
          const isActive = isSelected && !!planPrice;
          
          return (
            <div key={plan} className="relative">
              <button
                type="button"
                onClick={() => handlePlanClick(plan)}
                className={`w-full flex flex-col items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                  isActive
                    ? "border-primary-orange bg-primary-orange/10 text-primary-orange"
                    : isInputActive
                    ? "border-primary-orange/50 bg-primary-orange/5"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                <span className="font-medium">{plan} Months</span>
                {isActive && !isInputActive && (
                  <span className="text-xs mt-1 text-gray-600">${planPrice}/month</span>
                )}
              </button>
              
              {/* Remove button for active plans (with price) */}
              {isActive && !isInputActive && (
                <button
                  type="button"
                  onClick={(e) => handleRemovePlan(plan, e)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              
              {/* Price input popup */}
              {isInputActive && (
                <div className="absolute top-full left-0 right-0 mt-2 z-10 bg-white border border-gray-300 rounded-lg shadow-lg p-3">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                        $
                      </span>
                      <Input
                        type="text"
                        placeholder="Monthly price"
                        value={tempPrice}
                        onChange={(e) => handlePriceChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="pl-6 h-8 text-sm"
                        autoFocus
                      />
                    </div>
                    <button
                      type="button"
                      onClick={tempPrice ? handleClosePriceInput : handleCancelInput}
                      className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                      title={tempPrice ? "Save" : "Cancel"}
                    >
                      <X className="h-3 w-3 text-gray-600" />
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Press Enter or click × to save
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {errors.rentalPlans && (
        <p className="text-sm text-red-500">{errors.rentalPlans}</p>
      )}
      {errors.rentalPlanPrices && (
        <p className="text-sm text-red-500">{errors.rentalPlanPrices}</p>
      )}
    </div>
  );
}
