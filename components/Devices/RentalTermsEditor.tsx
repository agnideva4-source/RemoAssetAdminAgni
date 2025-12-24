"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { RentalTermItem } from "@/lib/interface/devices";
import { FileText, Plus, Trash2 } from "lucide-react";

interface RentalTermsEditorProps {
  terms: RentalTermItem[];
  onChange: (terms: RentalTermItem[]) => void;
}

// Static headings that cannot be changed - these are the standard rental term categories
const STATIC_HEADINGS = [
  "Rental Period",
  "Refundable Deposit",
  "Monthly Payments",
  "Device Care",
  "Insurance",
  "Return Policy",
  "Ownership",
  "Data & Privacy",
  "Technical Support",
  "Renewal & Extension",
];

export function RentalTermsEditor({ terms, onChange }: RentalTermsEditorProps) {
  const handleDescriptionChange = (index: number, description: string) => {
    const updatedTerms = [...terms];
    updatedTerms[index] = { ...updatedTerms[index], description };
    onChange(updatedTerms);
  };

  const handleAddCustomTerm = () => {
    onChange([
      ...terms,
      { heading: "", description: "" },
    ]);
  };

  const handleCustomHeadingChange = (index: number, heading: string) => {
    // Only allow changing heading for custom terms (after the static ones)
    if (index >= STATIC_HEADINGS.length) {
      const updatedTerms = [...terms];
      updatedTerms[index] = { ...updatedTerms[index], heading };
      onChange(updatedTerms);
    }
  };

  const handleRemoveCustomTerm = (index: number) => {
    // Only allow removing custom terms (after the static ones)
    if (index >= STATIC_HEADINGS.length) {
      const updatedTerms = terms.filter((_, i) => i !== index);
      onChange(updatedTerms);
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <FileText className="h-4 w-4 text-primary" />
        Rental Terms & Conditions
      </h4>
      <p className="text-xs text-gray-500 mb-4">
        By renting this device, the customer agrees to the following terms. You can customize the descriptions for each term.
      </p>
      
      <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
        {terms.map((term, index) => {
          const isStaticTerm = index < STATIC_HEADINGS.length;
          // Use heading as key for static terms (guaranteed unique), fallback to index for custom terms
          const termKey = isStaticTerm ? `static-${term.heading}` : `custom-${index}-${term.heading || 'new'}`;
          
          return (
            <div
              key={termKey}
              className="bg-white border border-gray-200 rounded-lg p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                {isStaticTerm ? (
                  <span className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded">
                      {index + 1}
                    </span>
                    {term.heading}
                  </span>
                ) : (
                  <div className="flex items-center gap-2 flex-1">
                    <span className="bg-blue-100 text-blue-600 text-xs font-medium px-2 py-0.5 rounded">
                      Custom
                    </span>
                    <Input
                      value={term.heading}
                      onChange={(e) => handleCustomHeadingChange(index, e.target.value)}
                      placeholder="Enter heading..."
                      className="flex-1 h-8 text-sm font-medium"
                    />
                  </div>
                )}
                {!isStaticTerm && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveCustomTerm(index)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Textarea
                value={term.description}
                onChange={(e) => handleDescriptionChange(index, e.target.value)}
                placeholder="Enter description for this term..."
                className="text-xs resize-none min-h-[60px]"
                rows={2}
              />
            </div>
          );
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAddCustomTerm}
        className="mt-4 w-full text-xs"
      >
        <Plus className="h-3 w-3 mr-1" />
        Add Custom Term
      </Button>

      <p className="text-xs text-gray-500 italic mt-3">
        These terms are displayed to customers during checkout and must be accepted before completing their rental order.
      </p>
    </div>
  );
}

