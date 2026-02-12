"use client"

import { useLanguage } from '@/contexts/LanguageContext'
import { useEffect } from 'react'

export default function LanguageDebug() {
  const { language, t } = useLanguage()

  useEffect(() => {
    console.log('🔍 LanguageDebug - Current language:', language)
    console.log('🔍 LanguageDebug - t("home"):', t('home'))
    console.log('🔍 LanguageDebug - t("getStarted"):', t('getStarted'))
  }, [language, t])

  return (
    <div className="fixed bottom-4 left-4 bg-black/80 text-white p-4 rounded-lg text-xs z-50">
      <div className="font-bold mb-2">Language Debug</div>
      <div>Current: {language}</div>
      <div>home: {t('home')}</div>
      <div>getStarted: {t('getStarted')}</div>
    </div>
  )
}
