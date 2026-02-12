import { NextRequest, NextResponse } from 'next/server'

// Health check utilities for N8N service monitoring
class N8NHealthChecker {
  private static instance: N8NHealthChecker
  private lastHealthCheck: Date | null = null
  private isHealthy: boolean = false
  
  static getInstance(): N8NHealthChecker {
    if (!N8NHealthChecker.instance) {
      N8NHealthChecker.instance = new N8NHealthChecker()
    }
    return N8NHealthChecker.instance
  }

  async quickConnectionCheck(url: string): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout
      
      const response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
        headers: {
          'User-Agent': 'NodeSail-HealthCheck/1.0'
        }
      })
      
      clearTimeout(timeoutId)
      return response.status < 500 // Accept any status below 500 as "reachable"
    } catch (error) {
      console.log('Quick connection check failed:', error instanceof Error ? error.message : 'Unknown error')
      return false
    }
  }

  async fullConnectionTest(url: string): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 20000) // 20 second timeout
      
      const testPayload = {
        chatInput: 'test',
        sessionId: 'health-check',
        action: 'healthCheck'
      }
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'NodeSail-HealthCheck/1.0'
        },
        body: JSON.stringify(testPayload),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      return response.ok
    } catch (error) {
      console.log('Full connection test failed:', error instanceof Error ? error.message : 'Unknown error')
      return false
    }
  }

  async checkHealth(url: string, useRetry: boolean = true): Promise<boolean> {
    const maxRetries = useRetry ? 3 : 1
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`N8N health check attempt ${attempt}/${maxRetries}...`)
        
        // Try quick check first
        const quickResult = await this.quickConnectionCheck(url)
        if (quickResult) {
          // If quick check passes, try full test
          const fullResult = await this.fullConnectionTest(url)
          if (fullResult) {
            this.isHealthy = true
            this.lastHealthCheck = new Date()
            console.log('N8N service health check passed')
            return true
          }
        }
        
        throw new Error('Health check failed')
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown health check error')
        console.log(`Health check attempt ${attempt} failed:`, lastError.message)
        
        // If this is not the last attempt, wait before retrying
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt - 1) * 1000 // Exponential backoff: 1s, 2s, 4s
          console.log(`Retrying health check in ${delay}ms...`)
          await new Promise(resolve => setTimeout(resolve, delay))
        }
      }
    }
    
    this.isHealthy = false
    this.lastHealthCheck = new Date()
    console.log('All N8N health check attempts failed')
    return false
  }

  getHealthStatus(): { isHealthy: boolean, lastChecked: Date | null } {
    return {
      isHealthy: this.isHealthy,
      lastChecked: this.lastHealthCheck
    }
  }
}

// Enhanced N8N Chat service with proper error handling and retry logic
class N8NChatService {
  private static instance: N8NChatService
  
  constructor() {
  }
  
  static getInstance(): N8NChatService {
    if (!N8NChatService.instance) {
      N8NChatService.instance = new N8NChatService()
    }
    return N8NChatService.instance
  }

  private async sendWithRetry(url: string, message: string, sessionId: string, maxRetries: number = 2): Promise<string> {
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        console.log(`N8N message send attempt ${attempt}/${maxRetries + 1}...`)
        return await this.sendToN8N(url, message, sessionId)
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown send error')
        console.log(`Send attempt ${attempt} failed:`, lastError.message)
        
        // If this is not the last attempt, wait before retrying
        if (attempt <= maxRetries) {
          const delay = 2000 // 2 second delay between attempts
          console.log(`Retrying message send in ${delay}ms...`)
          await new Promise(resolve => setTimeout(resolve, delay))
        }
      }
    }
    
    // If all retries failed, throw the last error
    throw lastError || new Error('All send attempts failed')
  }

  private async sendToN8N(url: string, message: string, sessionId: string): Promise<string> {
    console.log('=== N8N REQUEST ===')
    console.log('URL:', url)
    console.log('SessionId:', sessionId)
    
    // Prepare the payload for N8N webhook - simplified format
    const payload = {
      message: message,           // Primary message field
      chatInput: message,         // Alternative field name
      sessionId: sessionId,       // Session management
      timestamp: new Date().toISOString(),
      source: 'nodesail-chat'
    }
    
    let response: Response
    
    try {
      // 30 second timeout as per memory guidelines
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)
      
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'NodeSail-Chat/2.0'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
    } catch (fetchError) {
      console.error('N8N network error:', fetchError)
      
      if (fetchError instanceof Error) {
        if (fetchError.name === 'AbortError') {
          throw new Error('N8N_TIMEOUT')
        }
        if (fetchError.message.includes('fetch')) {
          throw new Error('N8N_NETWORK_ERROR')
        }
        if (fetchError.message.includes('ENOTFOUND') || fetchError.message.includes('ECONNREFUSED')) {
          throw new Error('N8N_SERVER_UNREACHABLE')
        }
      }
      
      throw new Error('N8N_CONNECTION_FAILED')
    }
    
    console.log('N8N response status:', response.status, response.statusText)
    
    // Handle HTTP error status codes
    if (!response.ok) {
      const errorText = await response.text()
      console.error('N8N HTTP error:', { status: response.status, statusText: response.statusText })
      
      if (response.status === 404) {
        throw new Error('N8N_WORKFLOW_NOT_FOUND')
      } else if (response.status === 401 || response.status === 403) {
        throw new Error('N8N_AUTH_FAILED')
      } else if (response.status === 500) {
        throw new Error('N8N_SERVER_ERROR')
      } else if (response.status >= 500) {
        throw new Error('N8N_SERVER_UNAVAILABLE')
      } else {
        throw new Error(`N8N_HTTP_ERROR_${response.status}`)
      }
    }
    
    const responseText = await response.text()
    console.log('N8N raw response text length:', responseText.length)
    
    return this.parseN8NResponse(responseText)
  }

  private parseN8NResponse(responseText: string): string {
    // Handle completely empty response - provide fallback instead of error
    if (responseText.trim() === '') {
      console.log('N8N returned empty response, providing fallback')
      return 'I received your message but I\'m having trouble processing it right now. Could you please try rephrasing your question or try again in a moment?'
    }
    
    // Try to parse as JSON first
    try {
      const data = JSON.parse(responseText)
      console.log('N8N response parsed as JSON:', data)
      
      // Handle various response formats
      const responseContent = data.output || data.response || data.message || data.text || data.content || data.answer
      if (responseContent) {
        return String(responseContent)
      }
      
      // If no recognizable content field, return stringified JSON
      return JSON.stringify(data)
    } catch (jsonError) {
      console.log('N8N response is not JSON, treating as plain text')
      
      // Handle HTML responses (error pages)
      if (responseText.includes('<!DOCTYPE html>') || responseText.includes('<html>')) {
        return 'I\'m experiencing technical difficulties. Please try again later.'
      }
      
      // For plain text responses, return as-is if reasonable length
      if (responseText.length < 5000) {
        return responseText.trim()
      }
      
      // Fallback for very long or unrecognized formats
      return 'I received your message but the response format was unexpected. Could you please try asking your question differently?'
    }
  }

  async sendMessage(message: string, sessionId: string): Promise<string> {
    const n8nUrl = process.env.N8N_CHAT_URL
    
    if (!n8nUrl) {
      throw new Error('N8N_CONFIG_MISSING')
    }
    
    // Send message with retry logic directly without health check
    return await this.sendWithRetry(n8nUrl, message, sessionId)
  }

  async getServiceStatus(): Promise<{ status: string, connectionIssue: boolean, details?: string }> {
    const n8nUrl = process.env.N8N_CHAT_URL
    
    if (!n8nUrl) {
      return {
        status: 'not_configured',
        connectionIssue: true,
        details: 'N8N_CONFIG_MISSING'
      }
    }
    
    // Simplified status check - just verify URL is configured
    return {
      status: 'configured',
      connectionIssue: false,
      details: 'Service is configured and ready'
    }
  }
}

// GET endpoint for service status checks
export async function GET(request: NextRequest) {
  try {
    const chatService = N8NChatService.getInstance()
    const status = await chatService.getServiceStatus()
    
    return NextResponse.json({
      ...status,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('GET /api/chat error:', error)
    
    return NextResponse.json(
      {
        status: 'error',
        connectionIssue: true,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// POST endpoint for sending chat messages  
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const message = body.message || body.text || body.content
    const sessionId = body.sessionId

    // Validate input
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { 
          error: 'Message is required and must be a string',
          connectionIssue: false,
          timestamp: new Date().toISOString()
        },
        { status: 400 }
      )
    }

    if (message.length > 10000) {
      return NextResponse.json(
        {
          error: 'Message is too long. Please keep your message under 10,000 characters.',
          connectionIssue: false,
          timestamp: new Date().toISOString()
        },
        { status: 400 }
      )
    }

    console.log('Processing chat message:', {
      messageLength: message.length,
      sessionId: sessionId || 'none'
    })

    const chatService = N8NChatService.getInstance()
    const chatResponse = await chatService.sendMessage(
      message.trim(), 
      sessionId || request.headers.get('x-session-id') || 'anonymous'
    )
    
    const successResponse = {
      response: chatResponse,
      timestamp: new Date().toISOString()
    }
    
    console.log('Chat message processed successfully')
    return NextResponse.json(successResponse)

  } catch (error) {
    console.error('=== CHAT API ERROR ===', error)
    
    // Map specific error codes to user-friendly messages
    const errorMessages: Record<string, string> = {
      'N8N_CONFIG_MISSING': 'Chat service is not properly configured. Please contact support.',
      'N8N_TIMEOUT': 'The chat service is taking too long to respond. Please try again in a moment.',
      'N8N_NETWORK_ERROR': 'Unable to connect to the chat service. Please check your connection and try again.',
      'N8N_CONNECTION_FAILED': 'Unable to connect to the chat service. Please try again.',
      'N8N_SERVER_UNREACHABLE': 'Our chat service is currently unavailable. You can create a support ticket for assistance.',
      'N8N_WORKFLOW_NOT_FOUND': 'Our chat service is currently unavailable. You can create a support ticket for assistance.',
      'N8N_AUTH_FAILED': 'Chat service authentication failed. Please contact support.',
      'N8N_SERVER_ERROR': 'The chat service is temporarily unavailable. Please try again in a few minutes.',
      'N8N_SERVER_UNAVAILABLE': 'The chat service is temporarily unavailable. Please try again in a few minutes.',
      'N8N_SERVICE_UNAVAILABLE': 'The chat service is currently unavailable. Please try again later or contact support.'
    }
    
    let userFriendlyMessage = 'I apologize, but I\'m experiencing technical difficulties. Please try again later.'
    
    if (error instanceof Error && errorMessages[error.message]) {
      userFriendlyMessage = errorMessages[error.message]
    } else if (error instanceof Error && error.message.startsWith('N8N_HTTP_ERROR_')) {
      userFriendlyMessage = 'Chat service encountered an error. Please try again later.'
    } else if (error instanceof Error && error.message.startsWith('N8N workflow error:')) {
      userFriendlyMessage = 'I encountered an error processing your request. Please try rephrasing your question.'
    }
    
    const errorResponse = {
      error: userFriendlyMessage,
      connectionIssue: true,
      timestamp: new Date().toISOString()
    }
    
    return NextResponse.json(errorResponse, { status: 500 })
  }
}
