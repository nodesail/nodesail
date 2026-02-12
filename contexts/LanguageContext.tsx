"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react'
import { translations, Language, TranslationKey } from '@/lib/translations'

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)

  // Load language from localStorage on mount
  useEffect(() => {
    setMounted(true)
    const savedLang = localStorage.getItem('preferredLanguage') as Language
    if (savedLang && translations[savedLang]) {
      console.log('📥 Loading saved language:', savedLang)
      setLanguageState(savedLang)
      // Update HTML lang attribute for accessibility
      document.documentElement.lang = savedLang
    }
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    console.log('🌍 Setting language to:', lang)
    setLanguageState(lang)
    localStorage.setItem('preferredLanguage', lang)
    // Update HTML lang attribute for accessibility
    document.documentElement.lang = lang
    
    // Trigger a custom event so components can react to language changes
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: lang } }))
    console.log('✅ Language changed successfully to:', lang)
  }, [])

  const t = useCallback((key: TranslationKey): string => {
    const translation = translations[language][key] || translations.en[key] || key
    console.log(`🔤 t('${key}') in ${language}:`, translation)
    return translation
  }, [language]) // Re-create this function when language changes

  const value = useMemo(() => ({
    language,
    setLanguage,
    t
  }), [language, setLanguage, t]) // Re-create context value when any of these change

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
