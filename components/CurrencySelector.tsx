'use client';

import { useState, useRef, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useCurrency, Currency, CURRENCY_SYMBOLS } from '@/lib/contexts/CurrencyContext';

export default function CurrencySelector() {
  const { currency, setCurrency, refreshRates, hasError } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Currencies to display
  const currencies: Currency[] = ['USD', 'BDT', 'GBP', 'EUR'];

  // Only show client-specific content after hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Refresh rates on page load
  useEffect(() => {
    refreshRates();
  }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Use stable values for SSR to prevent hydration mismatch
  const showError = mounted && hasError && currency !== 'USD';
  const displayCurrency = mounted ? currency : 'USD';
  const displaySymbol = mounted ? CURRENCY_SYMBOLS[currency] : CURRENCY_SYMBOLS['USD'];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent event from bubbling up
          setIsOpen(!isOpen);
        }}
        className={`nav-glow flex items-center gap-1 px-2 h-8 rounded-md text-sm transition-colors ${showError
          ? 'text-amber-500'
          : 'text-[#326CE5] dark:!text-white'
          }`}
        title="Currency"
        aria-label={`Select currency, current: ${displayCurrency}`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {showError ? (
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
        ) : (
          <span className="flex items-center">
            <span className="mr-1">{displaySymbol}</span>
            <span>{displayCurrency}</span>
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1 p-1 bg-white dark:bg-gray-900 rounded-md shadow-lg border border-[rgba(var(--primary),0.1)] min-w-[140px] z-50"
          onClick={(e) => e.stopPropagation()} // Prevent event from bubbling up
        >
          <div className="py-1">
            {currencies.map((curr) => (
              <button
                key={curr}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent event from bubbling up
                  setCurrency(curr);
                  setIsOpen(false);
                }}
                className={`
                  w-full text-left px-3 py-1.5 text-sm rounded-sm flex items-center justify-between
                  ${displayCurrency === curr ? 'bg-[rgba(var(--primary),0.08)] text-[rgb(31,41,55)] dark:!text-white' : 'text-[rgb(31,41,55)] dark:!text-white'}
                  ${mounted && hasError && curr !== 'USD' ? 'opacity-50' : ''}
                `}
              >
                <span className="flex items-center">
                  <span className="mr-1">{CURRENCY_SYMBOLS[curr]}</span>
                  <span>{curr}</span>
                </span>
                {mounted && hasError && curr !== 'USD' ? (
                  <span className="text-xs text-amber-500">Unavailable</span>
                ) : (
                  <span className="text-xs opacity-70">{CURRENCY_SYMBOLS[curr]}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}