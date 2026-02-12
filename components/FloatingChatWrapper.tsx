"use client"

import dynamic from "next/dynamic"

// Lazy load FloatingChat since it's not critical for initial render
const FloatingChat = dynamic(() => import("@/components/FloatingChat"), {
  ssr: false,
  loading: () => null
})

export default function FloatingChatWrapper() {
  return <FloatingChat />
}
