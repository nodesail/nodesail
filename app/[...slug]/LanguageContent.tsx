'use client';

import { useEffect, useState } from 'react';

interface LanguageContentProps {
  contentHtml: string;
  contentBnHtml: string | null;
}

export default function LanguageContent({ contentHtml, contentBnHtml }: LanguageContentProps) {
  const [language, setLanguage] = useState<string>('bn');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedLanguage = localStorage.getItem('language') || 'bn';
    setLanguage(savedLanguage);
  }, []);

  if (!isClient) {
    // Server-side rendering - show Bangla content by default if available, otherwise English
    if (contentBnHtml) {
      return (
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <div id="content-bn" className="content-container" dangerouslySetInnerHTML={{ __html: contentBnHtml }} />
        </div>
      );
    } else {
      return (
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <div id="content-en" className="content-container" dangerouslySetInnerHTML={{ __html: contentHtml }} />
        </div>
      );
    }
  }

  // If Bangla is selected but no Bangla content, show English content
  const effectiveLanguage = (language === 'bn' && !contentBnHtml) ? 'en' : language;

  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <div 
        id="content-en" 
        className={`content-container ${effectiveLanguage === 'en' ? '' : 'hidden'}`} 
        dangerouslySetInnerHTML={{ __html: contentHtml }} 
      />
      {contentBnHtml && (
        <div 
          id="content-bn" 
          className={`content-container ${effectiveLanguage === 'bn' ? '' : 'hidden'}`} 
          dangerouslySetInnerHTML={{ __html: contentBnHtml }} 
        />
      )}
    </div>
  );
} 