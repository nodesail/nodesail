'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

function CommunityRedirectContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [error, setError] = useState('')
  const [isRedirecting, setIsRedirecting] = useState(false)

  const targetUrl = searchParams?.get('target') || process.env.NEXT_PUBLIC_COMMUNITY_SITE_URL || (process.env.NODE_ENV === 'production' ? 'https://community.nodesail.com' : 'http://localhost:3050')

  useEffect(() => {
    console.log('Community redirect - Auth status:', { status, session: !!session, targetUrl });
    
    if (status === 'loading') return

    if (!session) {
      // Not authenticated, redirect to sign in with community redirect
      console.log('Not authenticated, redirecting to signin');
      const signInUrl = new URL('/auth/login', window.location.origin)
      signInUrl.searchParams.set('from', `/auth/community-redirect?target=${encodeURIComponent(targetUrl)}`)
      router.push(signInUrl.toString())
      return
    }

    console.log('Authenticated, generating SSO token');
    const generateSSOToken = async () => {
      try {
        setIsRedirecting(true)
        
        console.log('Generating SSO token for target:', targetUrl);
        const response = await fetch('/api/auth/generate-sso-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            redirectUrl: targetUrl,
          }),
        })

        console.log('SSO token response status:', response.status);
        if (!response.ok) {
          const errorText = await response.text();
          console.error('SSO token generation failed:', errorText);
          throw new Error(`Failed to generate SSO token: ${response.status}`)
        }

        const data = await response.json()
        console.log('SSO token response data:', data);
        
        if (data.success && data.redirectUrl) {
          console.log('Redirecting to community with SSO token:', data.redirectUrl);
          // Redirect to the community site with the SSO token
          window.location.href = data.redirectUrl
        } else {
          throw new Error('Invalid response from SSO token generation')
        }
      } catch (error) {
        console.error('Community SSO redirect error:', error)
        setError(`Failed to redirect to community site: ${error instanceof Error ? error.message : 'Unknown error'}`)
        setIsRedirecting(false)
      }
    }

    generateSSOToken()
  }, [session, status, targetUrl, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin"></div>
          </div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center max-w-md px-6">
          <h1 className="text-xl font-bold text-white mb-3">Redirect Error</h1>
          <p className="text-slate-400 mb-6 text-sm">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin"></div>
        </div>
        <p className="text-slate-300">
          {isRedirecting ? 'Redirecting to Nodesail Community...' : 'Preparing redirect...'}
        </p>
      </div>
    </div>
  )
}

export default function CommunityRedirect() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin"></div>
          </div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    }>
      <CommunityRedirectContent />
    </Suspense>
  )
}