"use client"

import React, { useState, useRef, useEffect } from 'react'
import { X, Send, RotateCcw, Trash2, Mic, Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChat } from '@/lib/hooks/useChat'

interface FloatingChatProps {
  className?: string
}

// Custom Chat Icon Component - Chat bubble with dots
const ChatIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg
    className={className}
    style={{ verticalAlign: 'text-bottom', display: 'inline-block', ...style }}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1024 1024"
    fill="currentColor"
  >
    {/* Filled background of chat bubble */}
    <path className="fill-blue-200 dark:fill-indigo-900 transition-colors duration-300" d="M512 160c-184.16 0-384 166.784-384 352 0 84.864 30.72 168.32 83.968 238.08l-58.368 145.92a32 32 0 0 0 39.872 42.24l175.616-58.56A461.056 461.056 0 0 0 512 928c256 0 448-203.904 448-416S768 160 512 160z" />
    {/* Outline of chat bubble */}
    <path className="fill-blue-600 dark:fill-indigo-400 transition-colors duration-300" d="m174.72 855.68 135.296-45.12 23.68 11.84C388.096 849.536 448.576 864 512 864c211.84 0 384-166.784 384-352S723.84 160 512 160 128 326.784 128 512c0 69.12 24.96 139.264 70.848 199.232l22.08 28.8-46.272 115.584zm-45.248 82.56A32 32 0 0 1 89.6 896l58.368-145.92C94.72 680.32 64 596.864 64 512 64 299.904 256 96 512 96s448 203.904 448 416-192 416-448 416a461.056 461.056 0 0 1-206.912-48.384l-175.616 58.56z" />
    {/* Three dots */}
    <path className="fill-blue-600 dark:fill-indigo-400 transition-colors duration-300" d="M512 563.2a51.2 51.2 0 1 1 0-102.4 51.2 51.2 0 0 1 0 102.4zm192 0a51.2 51.2 0 1 1 0-102.4 51.2 51.2 0 0 1 0 102.4zm-384 0a51.2 51.2 0 1 1 0-102.4 51.2 51.2 0 0 1 0 102.4z" />
  </svg>
)

// Custom Echo Icon Component
const EchoIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg
    className={className}
    style={{ verticalAlign: 'text-bottom', display: 'inline-block', ...style }}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 85.85 85.85"
    fill="currentColor"
  >
    <path d="m46.22,2.52v80.81c0,1.11-.95,2.05-2.25,2.39-.33.08-.68.13-1.05.13s-.72-.05-1.05-.13c-1.31-.33-2.25-1.28-2.25-2.39V2.52c0-1.39,1.48-2.52,3.3-2.52s3.3,1.13,3.3,2.52Z" />
    <path d="m59.43,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m85.85,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V26.9c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m85.85,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m72.64,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m33.02,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m6.6,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51S0,60.34,0,58.95V26.9C0,25.51,1.48,24.39,3.3,24.39s3.3,1.13,3.3,2.51Z" />
    <path d="m6.6,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
    <path d="m19.81,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z" />
  </svg>
)

const FloatingChat: React.FC<FloatingChatProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const [inputMessage, setInputMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const {
    messages,
    isLoading,
    isConnected,
    connectionError,
    isUnderMaintenance,
    sendMessage,
    clearMessages,
    checkConnection
  } = useChat()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Scroll to bottom immediately when chat opens (for loaded history)
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      // Use setTimeout to ensure DOM is fully rendered
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
      }, 0)
    }
  }, [isOpen])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Handle body scroll locking when chat is maximized or on mobile when open
  useEffect(() => {
    const handleScrollLock = () => {
      const isMobile = window.innerWidth < 640 // sm breakpoint

      if (isMaximized || (isOpen && isMobile)) {
        // Disable body scroll when maximized or when open on mobile
        document.body.style.overflow = 'hidden'
        document.body.style.position = 'fixed'
        document.body.style.width = '100%'
      } else {
        // Re-enable body scroll
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.width = ''
      }
    }

    handleScrollLock()

    // Listen for resize events to handle orientation changes
    window.addEventListener('resize', handleScrollLock)

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
      window.removeEventListener('resize', handleScrollLock)
    }
  }, [Boolean(isMaximized), Boolean(isOpen)])

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const message = inputMessage.trim()
    setInputMessage('')
    await sendMessage(message)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getConnectionStatusText = () => {
    if (isUnderMaintenance) {
      return 'Under Maintenance'
    }
    if (connectionError) {
      return 'Connection Error'
    }
    if (!isConnected) {
      return 'Connecting...'
    }
    return 'Connected'
  }

  const getConnectionStatusColor = () => {
    if (isUnderMaintenance || connectionError) {
      return 'text-red-200'
    }
    if (!isConnected) {
      return 'text-yellow-200'
    }
    return 'text-green-200'
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 max-sm:bottom-4 max-sm:right-4 ${className || ''}`}>
      {!isOpen && (
        <div className="relative group">
          <button
            onClick={() => setIsOpen(true)}
            className="h-20 w-20 cursor-pointer text-gray-700 dark:text-gray-300 transition-all duration-300 flex items-center justify-center hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(37,99,235,0.6)] dark:hover:drop-shadow-[0_0_15px_rgba(129,140,248,0.6)]"
            aria-label="Open chat with Echo AI assistant"
            title="Open chat"
          >
            <ChatIcon className="h-12 w-12 transition-transform duration-300" />
          </button>
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            Ask Echo
          </div>
        </div>
      )}

      {isOpen && (
        <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden transition-all duration-200 ${isMaximized
          ? 'fixed inset-4 w-auto h-auto'
          : 'w-80 h-[32rem] max-sm:fixed max-sm:inset-0 max-sm:w-full max-sm:h-[100dvh] max-sm:rounded-none max-sm:border-0'
          }`}>
          {/* Header - fixed on mobile */}
          <div className="bg-blue-600 dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] text-white px-4 py-2 flex items-center justify-between border-b border-blue-700 dark:border-indigo-500 max-sm:shrink-0 max-sm:sticky max-sm:top-0 max-sm:z-10">
            <div className="flex items-center gap-2" style={{ alignItems: 'center' }}>
              <EchoIcon className="h-4 w-4 text-white flex-shrink-0" style={{ marginTop: '1px' }} />
              <h3 className="font-semibold text-sm text-white leading-none m-0 p-0">Echo AI</h3>
            </div>
            <div className="flex items-center gap-1">
              {connectionError && (
                <Button
                  onClick={checkConnection}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white hover:bg-opacity-20 h-8 w-8 p-0 transition-all duration-200 rounded-md flex items-center justify-center"
                  title="Retry connection"
                >
                  <RotateCcw className="h-4 w-4 text-white" strokeWidth={2} />
                </Button>
              )}
              <Button
                onClick={clearMessages}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white hover:bg-opacity-20 h-8 w-8 p-0 transition-all duration-200 rounded-md flex items-center justify-center"
                title="Clear chat"
              >
                <Trash2 className="h-4 w-4 text-white" strokeWidth={2} />
              </Button>
              <Button
                onClick={() => setIsMaximized(!isMaximized)}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white hover:bg-opacity-20 h-8 w-8 p-0 transition-all duration-200 rounded-md flex items-center justify-center max-sm:hidden"
                title={isMaximized ? "Minimize" : "Maximize"}
              >
                {isMaximized ? (
                  <Minimize2 className="h-4 w-4 text-white" strokeWidth={2} />
                ) : (
                  <Maximize2 className="h-4 w-4 text-white" strokeWidth={2} />
                )}
              </Button>
              <Button
                onClick={() => setIsOpen(false)}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white hover:bg-opacity-20 h-8 w-8 p-0 transition-all duration-200 rounded-md flex items-center justify-center"
                title="Close chat"
              >
                <X className="h-4 w-4 text-white" strokeWidth={2} />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-sm:h-[calc(100dvh-140px)] max-sm:overflow-y-auto">
            {messages.length === 0 && !isLoading && (
              <div className="text-center text-gray-500 dark:text-gray-400 text-sm">
                "Start a conversation with our support team"
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg text-sm ${message.role === 'user'
                    ? 'bg-blue-600 dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                    }`}
                >
                  <div className="whitespace-pre-wrap">
                    {message.content.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
                      if (part.match(/https?:\/\/[^\s]+/)) {
                        return (
                          <a
                            key={index}
                            href={part}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 underline"
                          >
                            {part}
                          </a>
                        )
                      }
                      return part
                    })}
                  </div>
                  <div
                    className={`text-xs mt-1 opacity-70 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                      }`}
                  >
                    {formatTimestamp(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing-bounce" style={{ animationDelay: '200ms' }}></div>
                    <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing-bounce" style={{ animationDelay: '400ms' }}></div>
                  </div>
                </div>
              </div>
            )}



            <div ref={messagesEndRef} />
          </div>

          {/* Input - fixed on mobile */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-4 max-sm:shrink-0 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:bg-white max-sm:dark:bg-gray-800">
            <div className="flex gap-2">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
                }}
                onKeyPress={handleKeyPress}
                placeholder={"Ask me anything..."}
                rows={1}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                style={{ minHeight: '40px', maxHeight: '120px' }}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] dark:hover:bg-[#326CE5] text-white rounded-md disabled:opacity-50 self-end mb-1 transition-all duration-300"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FloatingChat