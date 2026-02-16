"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface SearchableSelectProps {
  id: string;
  value: string;
  options: string[];
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
  error?: boolean;
  /**
   * When true, the user can only select from the dropdown options.
   * Typing is used for filtering only — the actual value is only set
   * when an option is selected. On blur the input reverts to the
   * last valid selection.
   */
  strict?: boolean;
  /**
   * When true, show the dropdown chevron and allow opening the panel even when
   * options are empty (e.g. while loading or when catalog has no devices).
   */
  showDropdownAffordance?: boolean;
  /** Shown in the dropdown when options are empty and not loading. */
  emptyMessage?: string;
  /** When true, show a "Loading..." state inside the dropdown when open. */
  loading?: boolean;
}

/**
 * A searchable dropdown component.
 * - Default mode: shows suggestions but allows any custom value.
 * - Strict mode: user must select from the list; typing only filters.
 */
export function SearchableSelect({
  id,
  value,
  options,
  placeholder,
  onChange,
  className,
  disabled,
  error,
  strict = false,
  showDropdownAffordance = false,
  emptyMessage = "No options found.",
  loading = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  // In strict mode `search` is the filter text (separate from the committed value)
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  // What shows in the <input>
  const inputValue = strict && isOpen ? search : value;

  // Filter options based on search text
  const filteredOptions = useMemo(() => {
    if (!options.length) return [];
    const query = strict ? search.toLowerCase().trim() : (search || value).toLowerCase().trim();
    if (!query) return options;
    return options.filter((opt) => opt.toLowerCase().includes(query));
  }, [options, search, value, strict]);

  // Show all options when dropdown is opened via chevron click
  const [showAll, setShowAll] = useState(false);
  const displayedOptions = useMemo(() => {
    if (showAll && !search) return options;
    return filteredOptions;
  }, [showAll, options, filteredOptions, search]);

  // Close dropdown on outside click — revert search in strict mode
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSearch("");
        setShowAll(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Reset highlight when options change
  // biome-ignore lint/correctness/useExhaustiveDependencies: must reset when options/filter change
  useEffect(() => {
    setHighlightIndex(-1);
  }, [displayedOptions]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[highlightIndex]) {
        (items[highlightIndex] as HTMLElement).scrollIntoView({
          block: "nearest",
        });
      }
    }
  }, [highlightIndex]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;

      if (strict) {
        // In strict mode, typing only filters — don't call onChange
        setSearch(val);
        setShowAll(false);
        if (!isOpen) setIsOpen(true);
      } else {
        // Free-form mode — update value directly
        onChange(val);
        setSearch(val);
        setShowAll(false);
        if (!isOpen && val.length > 0) {
          setIsOpen(true);
        }
        if (val === "" && options.length > 0) {
          setIsOpen(true);
          setShowAll(true);
        }
      }
    },
    [onChange, isOpen, options.length, strict]
  );

  const handleSelect = useCallback(
    (option: string) => {
      onChange(option);
      setSearch("");
      setIsOpen(false);
      setShowAll(false);
      inputRef.current?.blur();
    },
    [onChange]
  );

  const handleFocus = useCallback(() => {
    if (options.length > 0 || showDropdownAffordance) {
      setIsOpen(true);
      if (strict) {
        setSearch("");
        setShowAll(true);
      } else if (!value) {
        setShowAll(true);
      }
    }
  }, [options.length, value, strict, showDropdownAffordance]);

  const handleBlur = useCallback(() => {
    // In strict mode, revert search text on blur (value stays as last selection)
    if (strict) {
      // Small delay to allow click on dropdown option to fire first
      setTimeout(() => {
        setSearch("");
      }, 150);
    }
  }, [strict]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (
          e.key === "ArrowDown" ||
          e.key === "ArrowUp" ||
          e.key === "Enter"
        ) {
          setIsOpen(true);
          setShowAll(true);
          e.preventDefault();
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightIndex((prev) =>
            prev < displayedOptions.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIndex((prev) =>
            prev > 0 ? prev - 1 : displayedOptions.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (highlightIndex >= 0 && displayedOptions[highlightIndex]) {
            handleSelect(displayedOptions[highlightIndex]);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setSearch("");
          setShowAll(false);
          break;
      }
    },
    [isOpen, displayedOptions, highlightIndex, handleSelect]
  );

  const handleChevronClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      if (isOpen) {
        setIsOpen(false);
        setShowAll(false);
        setSearch("");
      } else {
        setIsOpen(true);
        setShowAll(true);
        setSearch("");
        inputRef.current?.focus();
      }
    },
    [disabled, isOpen]
  );

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onChange("");
      setSearch("");
      setShowAll(true);
      setIsOpen(true);
      inputRef.current?.focus();
    },
    [onChange]
  );

  const hasOptions = options.length > 0;
  const showChevron = hasOptions || showDropdownAffordance;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          placeholder={placeholder}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          readOnly={strict && !isOpen && !disabled}
          autoComplete="off"
          className={cn(
            "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
            "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
            showChevron && "pr-16",
            strict && !isOpen && "cursor-pointer",
            error && "border-red-500",
            className
          )}
        />
        {showChevron && (
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                tabIndex={-1}
              >
                <X className="size-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleChevronClick}
              className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              tabIndex={-1}
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </button>
          </div>
        )}
      </div>

      {isOpen &&
        (displayedOptions.length > 0 || loading || showDropdownAffordance) &&
        (loading ? (
          <div className="absolute z-50 mt-1 w-full rounded-md border bg-white/95 backdrop-blur-sm py-3 px-3 shadow-md text-sm text-muted-foreground">
            Loading…
          </div>
        ) : displayedOptions.length > 0 ? (
          <div
            ref={listRef}
            className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white/95 backdrop-blur-sm py-1 shadow-md animate-in fade-in-0 zoom-in-95"
          >
            {displayedOptions.map((option, idx) => (
              <div
                key={option}
                role="option"
                tabIndex={-1}
                aria-selected={option === value}
                className={cn(
                  "relative flex cursor-pointer items-center px-3 py-1.5 text-sm select-none",
                  "hover:bg-accent hover:text-accent-foreground",
                  highlightIndex === idx && "bg-accent text-accent-foreground",
                  option === value && "font-medium text-primary"
                )}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent input blur
                  handleSelect(option);
                }}
                onMouseEnter={() => setHighlightIndex(idx)}
              >
                {option}
              </div>
            ))}
          </div>
        ) : (
          <div className="absolute z-50 mt-1 w-full rounded-md border bg-white/95 backdrop-blur-sm py-2 px-3 shadow-md text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ))}

      {isOpen && displayedOptions.length === 0 && !loading && !showDropdownAffordance && (search || (!strict && value)) && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-white/95 backdrop-blur-sm py-2 px-3 shadow-md text-sm text-muted-foreground">
          {strict ? "No matching options found." : "No suggestions found. You can type a custom value."}
        </div>
      )}
    </div>
  );
}
