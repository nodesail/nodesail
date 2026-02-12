'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Loader2 } from 'lucide-react'

function SSORedirectContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [error, setError] = useState('')
  const [isRedirecting, setIsRedirecting] = useState(false)

  const targetUrl = searchParams?.get('target')

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      // Not authenticated, redirect to sign in
      router.push('/auth/login')
      return
    }

    if (!targetUrl) {
      setError('Missing target URL')
      return
    }

    const generateSSOToken = async () => {
      try {
        setIsRedirecting(true)
        
        const response = await fetch('/api/auth/generate-sso-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            redirectUrl: targetUrl,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to generate SSO token')
        }

        const data = await response.json()
        
        if (data.success && data.redirectUrl) {
          // Redirect to the payment site with the SSO token
          window.location.href = data.redirectUrl
        } else {
          throw new Error('Invalid response from SSO token generation')
        }
      } catch (error) {
        console.error('SSO redirect error:', error)
        setError('Failed to redirect to payment site')
        setIsRedirecting(false)
      }
    }

    generateSSOToken()
  }, [session, status, targetUrl, router])

  if (status === 'loading') {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Redirect Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="mt-2 text-sm text-muted-foreground">
        {isRedirecting ? 'Redirecting to payment site...' : 'Preparing redirect...'}
      </p>
    </div>
  )
}

export default function SSORedirectPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
      </div>
    }>
      <SSORedirectContent />
    </Suspense>
  )
}