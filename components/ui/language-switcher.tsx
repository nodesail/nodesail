"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Globe } from "lucide-react";

type Language = "en" | "bn";

interface LanguageSwitcherProps {
  className?: string;
  variant?: "default" | "prominent";
}

export function LanguageSwitcher({ className, variant = "default" }: LanguageSwitcherProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("bn");
  const [isHovered, setIsHovered] = useState(false);

  // Load saved language preference on component mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language;
    if (savedLanguage) {
      setCurrentLanguage(savedLanguage);
      document.documentElement.lang = savedLanguage;
    } else {
      // Set default to Bangla if no saved preference
      setCurrentLanguage("bn");
      document.documentElement.lang = "bn";
      localStorage.setItem("language", "bn");
    }
  }, []);

  const toggleLanguage = () => {
    const newLanguage = currentLanguage === "en" ? "bn" : "en";
    setCurrentLanguage(newLanguage);
    localStorage.setItem("language", newLanguage);
    document.documentElement.lang = newLanguage;

    // Toggle content visibility for static pages
    const contentEn = document.getElementById("content-en");
    const contentBn = document.getElementById("content-bn");

    if (contentEn && contentBn) {
      if (newLanguage === "bn") {
        contentEn.classList.add("hidden");
        contentBn.classList.remove("hidden");
      } else {
        contentEn.classList.remove("hidden");
        contentBn.classList.add("hidden");
      }
    }

    // Dispatch a custom event to notify about language change
    window.dispatchEvent(new CustomEvent("languageChanged", {
      detail: { language: newLanguage }
    }));
  };

  if (variant === "prominent") {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={toggleLanguage}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "rounded-full px-4 py-2 text-sm font-medium border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 hover:border-primary/30 transition-all duration-300 shadow-sm hover:shadow",
          "transform hover:-translate-y-0.5 active:translate-y-0",
          className
        )}
      >
        <span className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          <span className={cn("transition-all duration-300", isHovered ? "translate-x-0 opacity-100" : "")}>
            {currentLanguage === "en" ? "বাংলা" : "English"}
          </span>
        </span>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      className={cn("rounded-md px-3 py-1 text-sm", className)}
    >
      {currentLanguage === "en" ? "বাংলা" : "English"}
    </Button>
  );
} 