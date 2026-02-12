"use client"

import { useLanguage } from '@/contexts/LanguageContext'
import LanguageDebug from '@/components/LanguageDebug'

export default function TranslationDemo() {
  const { t, language, setLanguage } = useLanguage()

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <LanguageDebug />
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          Translation Demo
        </h1>
        
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Current Language: <span className="font-semibold text-primary">{language}</span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
            Use the language changer in the footer to see translations update in real-time.
          </p>
          
          {/* Quick test buttons */}
          <div className="flex gap-2 flex-wrap">
            <button 
              onClick={() => setLanguage('en')}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('es')}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            >
              ES
            </button>
            <button 
              onClick={() => setLanguage('fr')}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            >
              FR
            </button>
            <button 
              onClick={() => setLanguage('de')}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            >
              DE
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Navigation</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">home:</span> {t('home')}</div>
              <div><span className="text-gray-500">about:</span> {t('about')}</div>
              <div><span className="text-gray-500">services:</span> {t('services')}</div>
              <div><span className="text-gray-500">contact:</span> {t('contact')}</div>
              <div><span className="text-gray-500">pricing:</span> {t('pricing')}</div>
              <div><span className="text-gray-500">login:</span> {t('login')}</div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Common Actions</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">learnMore:</span> {t('learnMore')}</div>
              <div><span className="text-gray-500">getStarted:</span> {t('getStarted')}</div>
              <div><span className="text-gray-500">submit:</span> {t('submit')}</div>
              <div><span className="text-gray-500">cancel:</span> {t('cancel')}</div>
              <div><span className="text-gray-500">save:</span> {t('save')}</div>
              <div><span className="text-gray-500">delete:</span> {t('delete')}</div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Footer</h2>
            <div className="text-sm">
              <div><span className="text-gray-500">copyright:</span> {t('copyright')}</div>
              <div><span className="text-gray-500">allRightsReserved:</span> {t('allRightsReserved')}</div>
            </div>
          </div>
        </div>

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
            How to use translations in your components:
          </h3>
          <pre className="text-xs bg-white dark:bg-gray-800 p-3 rounded overflow-x-auto">
{`import { useLanguage } from '@/contexts/LanguageContext'

function MyComponent() {
  const { t } = useLanguage()
  
  return (
    <div>
      <h1>{t('home')}</h1>
      <button>{t('getStarted')}</button>
    </div>
  )
}`}
          </pre>
        </div>
      </div>
    </div>
  )
}
