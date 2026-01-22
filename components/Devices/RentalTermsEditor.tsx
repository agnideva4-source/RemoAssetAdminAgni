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

export function RentalTermsEditor({ terms, onChange }: RentalTermsEditorProps) {
  // Generate a stable unique key for each term based on its content
  const getTermKey = (term: RentalTermItem): string => {
    // Create a hash-like identifier from term content
    // Use JSON.stringify to create a unique identifier from the term object
    const termString = JSON.stringify(term);
    // Simple hash function to create a short unique identifier
    let hash = 0;
    for (let i = 0; i < termString.length; i++) {
      const char = termString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return `term-${Math.abs(hash)}`;
  };

  const handleHeadingChange = (index: number, heading: string) => {
    const updatedTerms = [...terms];
    updatedTerms[index] = { ...updatedTerms[index], heading };
    onChange(updatedTerms);
  };

  const handleDescriptionChange = (index: number, description: string) => {
    const updatedTerms = [...terms];
    updatedTerms[index] = { ...updatedTerms[index], description };
    onChange(updatedTerms);
  };

  const handleAddTerm = () => {
    onChange([...terms, { heading: "", description: "" }]);
  };

  const handleRemoveTerm = (index: number) => {
    const updatedTerms = terms.filter((_, i) => i !== index);
    onChange(updatedTerms);
  };

  return (
    <div className="border border-gray-200 rounded-2xl p-4 mt-4 bg-white">
      <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <FileText className="h-4 w-4 text-primary" />
        Rental Terms & Conditions
      </h4>

      {terms.length === 0 ? (
        <div className="text-center py-6 text-gray-400 text-sm border border-dashed border-gray-300 rounded-lg">
          No terms added yet. Click the button below to add your first term.
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
          {terms.map((term, index) => (
            <div
              key={getTermKey(term)}
              className="bg-white border border-gray-200 rounded-lg p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1">
                  <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded min-w-[24px] text-center">
                    {index + 1}
                  </span>
                  <Input
                    value={term.heading}
                    onChange={(e) => handleHeadingChange(index, e.target.value)}
                    placeholder="Enter term heading..."
                    className="flex-1 h-8 text-sm font-medium"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveTerm(index)}
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <Textarea
                value={term.description}
                onChange={(e) => handleDescriptionChange(index, e.target.value)}
                placeholder="Enter description for this term..."
                className="text-xs resize-none min-h-[60px]"
                rows={2}
              />
            </div>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAddTerm}
        className="mt-4 w-full text-xs"
      >
        <Plus className="h-3 w-3 mr-1" />
        Add Term
      </Button>

      <p className="text-xs text-gray-500 italic mt-3">
        These terms are displayed to customers during checkout and must be
        accepted before completing their rental order.
      </p>
    </div>
  );
}
