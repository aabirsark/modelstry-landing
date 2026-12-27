"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, Loader2, Check } from "lucide-react";
import clsx from "clsx";

interface SearchableSelectProps {
  id?: string;
  value: string;
  options: string[];
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  emptyMessage?: string;
  maxVisible?: number;
  onChange: (value: string) => void;
}

export function SearchableSelect({
  id,
  value,
  options,
  placeholder,
  searchPlaceholder = "Search...",
  disabled = false,
  isLoading = false,
  emptyMessage = "No matches found",
  maxVisible = 150,
  onChange,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter((opt) => opt.toLowerCase().includes(trimmed));
  }, [options, query]);

  const visibleOptions = useMemo(
    () => filteredOptions.slice(0, maxVisible),
    [filteredOptions, maxVisible]
  );

  const hasMore = filteredOptions.length > maxVisible;

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery("");
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (selected: string) => {
    onChange(selected);
    setIsOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (!isOpen) {
      if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        Math.min(prev + 1, Math.max(visibleOptions.length - 1, 0))
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = visibleOptions[highlightedIndex];
      if (chosen) {
        handleSelect(chosen);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev);
        }}
        className={clsx(
          "w-full h-12 px-4 flex items-center justify-between gap-2 text-sm text-left bg-white/5 border rounded-xl transition-all",
          disabled
            ? "border-white/5 text-gray-500 cursor-not-allowed opacity-60"
            : isOpen
              ? "border-white/30 ring-1 ring-white/30 bg-white/10 text-white cursor-pointer"
              : "border-white/10 hover:bg-white/10 text-white cursor-pointer"
        )}
      >
        <span
          className={clsx(
            "truncate",
            value ? "text-white" : disabled ? "text-gray-500" : "text-gray-400"
          )}
        >
          {isLoading ? "Loading..." : value || placeholder}
        </span>
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-gray-400 shrink-0 animate-spin" />
        ) : (
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            className="shrink-0"
          >
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </motion.div>
        )}
      </button>

      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#1A1A1E] border border-white/10 rounded-xl shadow-2xl z-30 overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2 border-b border-white/10">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full h-9 pl-8 pr-3 text-xs text-white placeholder-gray-500 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent"
                />
              </div>
            </div>

            {/* Options List */}
            <div
              ref={listRef}
              role="listbox"
              className="max-h-52 overflow-y-auto custom-scrollbar"
            >
              {visibleOptions.length === 0 ? (
                <div className="px-4 py-3 text-xs text-gray-400 text-center">
                  {emptyMessage}
                </div>
              ) : (
                <>
                  {visibleOptions.map((option, index) => {
                    const isSelected = option === value;
                    const isHighlighted = index === highlightedIndex;
                    return (
                      <div
                        key={option}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => handleSelect(option)}
                        className={clsx(
                          "px-4 py-2.5 text-sm cursor-pointer flex items-center justify-between gap-2 transition-colors",
                          isSelected
                            ? "bg-white/15 text-white font-medium"
                            : isHighlighted
                              ? "bg-white/10 text-white"
                              : "text-gray-300 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <span className="truncate">{option}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-white shrink-0" />
                        )}
                      </div>
                    );
                  })}
                  {hasMore && (
                    <div className="px-4 py-2 text-[11px] text-gray-500 text-center border-t border-white/5">
                      Showing first {maxVisible} of {filteredOptions.length} — type to filter
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

