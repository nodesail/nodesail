import { useState, useCallback, useRef, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

export interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

export interface UseChatReturn {
  messages: ChatMessage[]
  isLoading: boolean
  error: string | null
  isConnected: boolean
  connectionError: boolean
  isUnderMaintenance: boolean
  sendMessage: (content: string) => Promise<void>
  clearMessages: () => void
  retryLastMessage: () => Promise<void>
  checkConnection: () => Promise<void>
}

export const useChat = (): UseChatReturn => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState(false)
  const [isUnderMaintenance, setIsUnderMaintenance] = useState(false)
  // Initialize session ID with temporary value, will be set properly in useEffect
  const sessionId = useRef<string>('')
  const [isSessionReady, setIsSessionReady] = useState(false)
  const lastUserMessage = useRef<string>('')

  // Initialize session ID on client side only
  useEffect(() => {
    const initializeSession = () => {
      try {
        const existingSessionId = sessionStorage.getItem('chat-session-id')
        if (existingSessionId) {
          console.log('Using existing session ID:', existingSessionId)
          sessionId.current = existingSessionId
        } else {
          const newSessionId = uuidv4()
          sessionStorage.setItem('chat-session-id', newSessionId)
          console.log('Created new session ID:', newSessionId)
          sessionId.current = newSessionId
        }
        setIsSessionReady(true)
      } catch (error) {
        console.warn('Failed to initialize session ID:', error)
        // Fallback: create session ID without storage
        sessionId.current = uuidv4()
        setIsSessionReady(true)
      }
    }

    initializeSession()
  }, [])

  // Load messages from Redis after session is ready
  useEffect(() => {
    if (!isSessionReady || !sessionId.current) return

    const loadChatHistory = async () => {
      try {
        console.log('Loading chat history from Redis for session:', sessionId.current)
        
        const response = await fetch(`/api/chat-history?sessionId=${encodeURIComponent(sessionId.current)}`)
        
        if (response.ok) {
          const data = await response.json()
          
          if (data.sessionExists && data.messages && data.messages.length > 0) {
            // Restore timestamp objects
            const messagesWithDates = data.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }))
            setMessages(messagesWithDates)
            console.log(`Loaded ${messagesWithDates.length} messages from Redis`)
          } else {
            console.log('No existing chat history found in Redis')
          }
        } else {
          console.warn('Failed to load chat history from server:', response.statusText)
        }
      } catch (error) {
        console.warn('Failed to load chat history from Redis:', error)
        // Continue without loaded messages if Redis fails
      }
    }

    loadChatHistory()
  }, [isSessionReady])

  // Save messages to Redis whenever messages change (only if session is ready)
  useEffect(() => {
    if (!isSessionReady || !sessionId.current || messages.length === 0) return

    const saveChatHistory = async () => {
      try {
        console.log('Saving chat history to Redis for session:', sessionId.current)
        
        // Convert messages to serializable format
        const serializableMessages = messages.map(msg => ({
          ...msg,
          timestamp: msg.timestamp.toISOString()
        }))
        
        const response = await fetch('/api/chat-history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId: sessionId.current,
            messages: serializableMessages
          })
        })
        
        if (response.ok) {
          console.log('Successfully saved chat history to Redis')
        } else {
          console.warn('Failed to save chat history to server:', response.statusText)
        }
      } catch (error) {
        console.warn('Failed to save chat history to Redis:', error)
        // Continue without saving if Redis fails
      }
    }

    // Debounce the save operation to avoid too frequent saves
    const timeoutId = setTimeout(saveChatHistory, 1000)
    return () => clearTimeout(timeoutId)
  }, [messages, isSessionReady])

  // Connection status checking function with exponential backoff
  const checkConnection = useCallback(async () => {
    const maxRetries = 3
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Checking chat connection status (attempt ${attempt}/${maxRetries})...`)
        
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
        
        const response = await fetch('/api/chat', {
          signal: controller.signal
        })
        
        clearTimeout(timeoutId)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Connection check response:', data)
          
          // Service is connected if status is 'configured' AND no connection issues
          const isServiceConnected = data.status === 'configured' && !data.connectionIssue
          
          setIsConnected(isServiceConnected)
          setConnectionError(!isServiceConnected)
          setIsUnderMaintenance(!isServiceConnected)
          
          console.log('Connection status updated:', {
            status: data.status,
            connectionIssue: data.connectionIssue,
            isServiceConnected,
            testResult: data.connectionTest
          })
          
          return // Success! Exit the retry loop
        } else {
          throw new Error(`HTTP ${response.status}`)
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown connection error')
        console.log(`Connection check attempt ${attempt} failed:`, lastError.message)
        
        // If this is not the last attempt, wait before retrying
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt - 1) * 1000 // Exponential backoff: 1s, 2s, 4s
          console.log(`Retrying connection check in ${delay}ms...`)
          await new Promise(resolve => setTimeout(resolve, delay))
        }
      }
    }
    
    // All retries failed
    console.log('All connection check attempts failed, marking as disconnected')
    setIsConnected(false)
    setConnectionError(true)
    setIsUnderMaintenance(true)
  }, [])
  
  // Initialize welcome message when service becomes available (only if no saved messages and session is ready)
  useEffect(() => {
    // Only show welcome message if we're connected and have no messages
    if (isSessionReady && isConnected && !connectionError && messages.length === 0) {
      const welcomeMessage = {
        id: '1',
        content: 'Hello! I\'m here to help you with any questions about Nodesail. How can I assist you today?',
        role: 'assistant' as const,
        timestamp: new Date()
      }
      setMessages([welcomeMessage])
    } else if (isSessionReady && messages.length === 0) {
      // Always show welcome message initially, regardless of connection status
      // since the actual chat functionality might work even if health check is inconsistent
      const welcomeMessage = {
        id: '1',
        content: 'Hello! I\'m here to help you with any questions about Nodesail. How can I assist you today?',
        role: 'assistant' as const,
        timestamp: new Date()
      }
      setMessages([welcomeMessage])
    }
  }, [isSessionReady, isConnected, connectionError, messages.length])

  // Check connection only on mount (no periodic checking)
  useEffect(() => {
    checkConnection()
    // No periodic interval - only check when user sends messages
  }, [checkConnection])

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return

    // Create and immediately show the user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: content.trim(),
      role: 'user',
      timestamp: new Date()
    }

    lastUserMessage.current = content.trim()
    setMessages(prev => [...prev, userMessage])
    setError(null)
    // Don't set loading immediately - wait until actual execution starts

    // Check connection status after showing user message
    await checkConnection()

    // Now start loading indicator since we're about to begin execution
    setIsLoading(true)

    try {
      // Retry logic for better reliability
      const maxRetries = 2
      let lastError: Error | null = null

      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          console.log(`Sending message (attempt ${attempt}/${maxRetries})...`)
          
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: userMessage.content,
              sessionId: sessionId.current
            })
          })

          console.log('API response status:', response.status, response.statusText)

          if (!response.ok) {
            let errorData
            const responseText = await response.text()
            
            try {
              errorData = JSON.parse(responseText)
              // Ensure errorData has the expected structure
              if (!errorData || typeof errorData !== 'object') {
                errorData = { error: 'Server returned invalid response', connectionIssue: true }
              }
            } catch (jsonError) {
              console.warn('Failed to parse error response as JSON, using fallback')
              errorData = { 
                error: `Server returned invalid response (HTTP ${response.status})`, 
                connectionIssue: true,
                details: responseText || `HTTP ${response.status}: ${response.statusText}`
              }
            }
            
            // Update connection status if there's a connection issue
            if (errorData.connectionIssue) {
              setIsConnected(false)
              setConnectionError(true)
              
              // Check if it's a maintenance scenario
              const isMaintenanceError = errorData.error && (
                errorData.error.toLowerCase().includes('under maintenance') ||
                errorData.error.toLowerCase().includes('currently unavailable')
              )
              setIsUnderMaintenance(isMaintenanceError)
            }
            
            // Use the user-friendly error message from the API
            const userMessage = errorData.error || errorData.details || `Server error (HTTP ${response.status})`
            
            // If it's a timeout error and we haven't used all retries, continue to next attempt
            if (attempt < maxRetries && userMessage.toLowerCase().includes('timeout')) {
              console.log(`Timeout error on attempt ${attempt}, retrying...`)
              lastError = new Error(userMessage)
              await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds before retry
              continue
            }
            
            throw new Error(userMessage)
          }

          const responseText = await response.text()
          console.log('Success response text:', responseText)
          
          let data
          try {
            data = JSON.parse(responseText)
          } catch (jsonError) {
            console.error('Failed to parse success response as JSON:', jsonError)
            console.error('Response text:', responseText)
            throw new Error('Server returned invalid JSON response')
          }
          
          console.log('API response data:', data)
          
          // Update connection status on successful response
          setIsConnected(true)
          setConnectionError(false)
          setIsUnderMaintenance(false)
          
          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: data.response || 'I apologize, but I\'m having trouble processing your request right now.',
            role: 'assistant',
            timestamp: new Date()
          }

          setMessages(prev => [...prev, assistantMessage])
          return // Success! Exit the retry loop
          
        } catch (err) {
          lastError = err instanceof Error ? err : new Error('Unknown error')
          
          // If this is the last attempt or it's not a timeout error, break the loop
          if (attempt === maxRetries || !lastError.message.toLowerCase().includes('timeout')) {
            break
          }
          
          console.log(`Error on attempt ${attempt}, retrying...`, lastError.message)
          await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds before retry
        }
      }
      
      // Handle the final error after all retry attempts
      if (lastError) {
        // Update connection status on any error
        setIsConnected(false)
        setConnectionError(true)
        
        let userFriendlyMessage = 'I apologize, but I\'m experiencing technical difficulties. Please try again later.'
        let isMaintenanceScenario = false
        
        const errorMessageLower = lastError.message.toLowerCase()
        
        if (errorMessageLower.includes('under maintenance') || errorMessageLower.includes('currently unavailable')) {
          userFriendlyMessage = `${lastError.message}\n\nFor immediate assistance, please create a support ticket: https://support.nodesail.com`
          isMaintenanceScenario = true
        } else if (errorMessageLower.includes('network') || errorMessageLower.includes('fetch') || errorMessageLower.includes('failed to fetch')) {
          userFriendlyMessage = 'Unable to connect to the chat service. Please check your internet connection and try again.\n\nIf the issue persists, create a support ticket: https://support.nodesail.com'
        } else if (errorMessageLower.includes('timeout') || errorMessageLower.includes('taking too long')) {
          userFriendlyMessage = 'The chat service is taking too long to respond. I\'ve tried multiple times but the service seems to be experiencing high load. Please try again in a few minutes.\n\nFor immediate help, create a support ticket: https://support.nodesail.com'
        } else if (errorMessageLower.includes('unavailable') || errorMessageLower.includes('unreachable') || errorMessageLower.includes('currently unavailable')) {
          userFriendlyMessage = 'The chat service is currently unavailable. We\'re working to resolve this issue.\n\nFor immediate assistance, please create a support ticket: https://support.nodesail.com'
        } else if (errorMessageLower.includes('configuration') || errorMessageLower.includes('auth') || errorMessageLower.includes('contact support')) {
          userFriendlyMessage = 'Chat service is temporarily unavailable. Please try again in a few minutes.\n\nIf you need immediate help, create a support ticket: https://support.nodesail.com'
        } else if (errorMessageLower.includes('server returned invalid response') || errorMessageLower.includes('server error')) {
          userFriendlyMessage = 'Chat service encountered an error. Please try again later.\n\nFor assistance, create a support ticket: https://support.nodesail.com'
        } else if (lastError.message.length > 10 && !errorMessageLower.includes('http') && !errorMessageLower.includes('error')) {
          // Use the error message as-is if it's already user-friendly and doesn't contain technical details
          userFriendlyMessage = `${lastError.message}\n\nFor assistance, create a support ticket: https://support.nodesail.com`
        } else {
          // Default fallback with support ticket link
          userFriendlyMessage = 'I\'m experiencing technical difficulties. Please try again later.\n\nFor immediate assistance, create a support ticket: https://support.nodesail.com'
        }
        
        setIsUnderMaintenance(isMaintenanceScenario)
        
        const assistantErrorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: userFriendlyMessage,
          role: 'assistant',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, assistantErrorMessage])
        
        // Only log technical details in development, set user-friendly error for UI
        if (process.env.NODE_ENV === 'development') {
          console.warn('Chat error details:', lastError.message)
        }
        setError(userFriendlyMessage)
        
        // Connection will be checked on next user message
      }
    } finally {
      // Always set loading to false, whether success or failure
      setIsLoading(false)
    }
  }, [isLoading, checkConnection])

  const clearMessages = useCallback(async () => {
    if (!isSessionReady || !sessionId.current) return

    try {
      console.log('Clearing chat history from Redis for session:', sessionId.current)
      
      // Clear from Redis
      const response = await fetch(`/api/chat-history?sessionId=${encodeURIComponent(sessionId.current)}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        console.warn('Failed to clear chat history from server:', response.statusText)
      }
    } catch (error) {
      console.warn('Failed to clear chat history from Redis:', error)
    }
    
    // Clear local state
    setMessages([
      {
        id: '1',
        content: 'Hello! I\'m here to help you with any questions about Nodesail. How can I assist you today?',
        role: 'assistant',
        timestamp: new Date()
      }
    ])
    setError(null)
    
    // Generate new session ID for fresh start
    try {
      const newSessionId = uuidv4()
      sessionId.current = newSessionId
      sessionStorage.setItem('chat-session-id', newSessionId)
      console.log('Generated new session ID for fresh start:', newSessionId)
    } catch (error) {
      console.warn('Failed to save new session ID:', error)
      // Continue with in-memory session ID
      sessionId.current = uuidv4()
    }
  }, [isSessionReady, isConnected, connectionError])

  const retryLastMessage = useCallback(async () => {
    if (lastUserMessage.current && !isLoading) {
      // Clear previous error before retrying
      setError(null)
      // Clear connection error state
      setConnectionError(false)
      // Set loading state to show thinking indicator
      setIsLoading(true)
      // Update connection status
      await checkConnection()
      // Retry the last message
      await sendMessage(lastUserMessage.current)
    }
  }, [sendMessage, isLoading, checkConnection])



  return {
    messages,
    isLoading,
    error,
    isConnected,
    connectionError,
    isUnderMaintenance,
    sendMessage,
    clearMessages,
    retryLastMessage,
    checkConnection
  }
}
