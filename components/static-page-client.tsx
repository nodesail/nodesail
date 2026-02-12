"use client";

import { useEffect } from 'react';
import { LanguageSwitcher } from "@/components/ui/language-switcher";

// Static Page Client Component
export default function StaticPageClient({ html, bnHtml }: { html: string, bnHtml?: string }) {
  // Set up language on component mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language");
    const contentEn = document.getElementById("content-en");
    const contentBn = document.getElementById("content-bn");
    
    if (contentEn && contentBn && savedLanguage === "bn") {
      contentEn.classList.add("hidden");
      contentBn.classList.remove("hidden");
    }
  }, []);
  
  return (
    <div className="container max-w-4xl mx-auto px-4 py-12 bg-background rounded-lg shadow-sm">
      <div className="flex justify-end mb-4">
        <LanguageSwitcher variant="prominent" />
      </div>
      
      <div className="prose prose-slate dark:prose-invert max-w-none">
        <div id="content-en" className="content-container" dangerouslySetInnerHTML={{ __html: html }} />
        {bnHtml && (
          <div id="content-bn" className="content-container hidden" dangerouslySetInnerHTML={{ __html: bnHtml }} />
        )}
      </div>
    </div>
  );
} 