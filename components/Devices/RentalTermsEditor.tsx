"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { RentalTermItem } from "@/lib/interface/devices";
import { FileText, Plus, Trash2 } from "lucide-react";
import { useMemo, useRef, useCallback, memo } from "react";

interface RentalTermsEditorProps {
  terms: RentalTermItem[];
  onChange: (terms: RentalTermItem[]) => void;
}

// Memoized term item component to prevent unnecessary re-renders
const TermItem = memo(({ 
  term, 
  index, 
  onHeadingChange, 
  onDescriptionChange, 
  onRemove 
}: {
  term: RentalTermItem;
  index: number;
  onHeadingChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onRemove: () => void;
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded min-w-[24px] text-center">
            {index + 1}
          </span>
          <Input
            value={term.heading}
            onChange={(e) => onHeadingChange(e.target.value)}
            placeholder="Enter term heading..."
            className="flex-1 h-8 text-sm font-medium"
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <Textarea
        value={term.description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Enter description for this term..."
        className="text-xs resize-none min-h-[60px]"
        rows={2}
      />
    </div>
  );
});

TermItem.displayName = "TermItem";

export function RentalTermsEditor({ terms, onChange }: RentalTermsEditorProps) {
  // Track stable IDs for each term position to avoid re-rendering on content changes
  const stableIdsRef = useRef<string[]>([]);
  const idCounterRef = useRef(0);
  // Use ref to access latest terms without causing re-renders
  const termsRef = useRef(terms);
  termsRef.current = terms;

  // Generate stable keys that don't change when term content changes
  // Only update when the array length changes (items added/removed)
  const termKeys = useMemo(() => {
    // If we have fewer IDs than terms, add new ones at the end
    while (stableIdsRef.current.length < terms.length) {
      stableIdsRef.current.push(`term-${idCounterRef.current++}`);
    }
    
    // If we have more IDs than terms, remove from the end (items were deleted)
    if (stableIdsRef.current.length > terms.length) {
      stableIdsRef.current = stableIdsRef.current.slice(0, terms.length);
    }
    
    return [...stableIdsRef.current]; // Return a copy to ensure React sees it as new array when length changes
  }, [terms.length]); // Only recalculate when array length changes, not content

  // Memoize handlers using refs to prevent unnecessary re-renders
  const handleHeadingChange = useCallback((index: number, heading: string) => {
    const currentTerms = termsRef.current;
    onChange(currentTerms.map((term, i) => i === index ? { ...term, heading } : term));
  }, [onChange]);

  const handleDescriptionChange = useCallback((index: number, description: string) => {
    const currentTerms = termsRef.current;
    onChange(currentTerms.map((term, i) => i === index ? { ...term, description } : term));
  }, [onChange]);

  const handleAddTerm = useCallback(() => {
    const currentTerms = termsRef.current;
    onChange([...currentTerms, { heading: "", description: "" }]);
  }, [onChange]);

  const handleRemoveTerm = useCallback((index: number) => {
    const currentTerms = termsRef.current;
    onChange(currentTerms.filter((_, i) => i !== index));
  }, [onChange]);

  // Create memoized handlers for each term index to prevent re-renders
  // Use Array.from with length to avoid depending on terms array directly
  const termHandlers = useMemo(() => {
    return Array.from({ length: terms.length }, (_, index) => ({
      onHeadingChange: (value: string) => handleHeadingChange(index, value),
      onDescriptionChange: (value: string) => handleDescriptionChange(index, value),
      onRemove: () => handleRemoveTerm(index),
    }));
  }, [terms.length, handleHeadingChange, handleDescriptionChange, handleRemoveTerm]);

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
            <TermItem
              key={termKeys[index]}
              term={term}
              index={index}
              onHeadingChange={termHandlers[index].onHeadingChange}
              onDescriptionChange={termHandlers[index].onDescriptionChange}
              onRemove={termHandlers[index].onRemove}
            />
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
