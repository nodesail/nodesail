interface ChatConfig {
  url: string
}

interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

class N8NChatService {
  private config: ChatConfig

  constructor() {
    this.config = {
      url: process.env.N8N_CHAT_URL || ''
    }
    
    console.log('N8N Chat Service initialized with config:', {
      url: this.config.url ? 'Set' : 'Not set'
    })
  }

  async sendMessage(message: string, sessionId?: string): Promise<string> {
    try {
      console.log('Sending message to N8N:', { message, sessionId, url: this.config.url })
      
      const response = await fetch(this.config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          chatInput: message,
          message: message,
          timestamp: new Date().toISOString(),
          sessionId: sessionId || 'default'
        })
      })

      console.log('N8N response status:', response.status, response.statusText)
      console.log('N8N response headers:', Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorText = await response.text()
        console.error('N8N error response:', errorText)
        
        // Handle specific error cases
        if (response.status === 404) {
          throw new Error('N8N workflow not found or not activated. Please check if the workflow is active.')
        } else if (response.status === 401 || response.status === 403) {
          throw new Error('N8N authentication failed. Please check your credentials.')
        } else if (response.status >= 500) {
          throw new Error('N8N server error. Please try again later.')
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      console.log('N8N response data:', data)
      
      // Handle different response formats from n8n
      if (data.type === 'error') {
        console.error('N8N workflow error:', data.content)
        throw new Error(`N8N workflow error: ${data.content}`)
      }
      
      if (typeof data === 'string') {
        return data
      }
      
      // Handle streaming response format
      if (data.type === 'end' && data.data) {
        return data.data.response || data.data.message || data.data.text || data.data
      }
      
      // Handle standard response formats
      return data.response || data.message || data.text || data.output || data.content || 'Thank you for your message. I\'ll get back to you soon.'
    } catch (error) {
      console.error('Failed to send message to N8N chat:', error)
      
      // Provide more specific error messages
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to N8N. Please check your internet connection and CORS settings.')
      }
      
      if (error instanceof Error) {
        throw error
      }
      
      throw new Error('Chat service is currently unavailable. Please try again later.')
    }
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    // Since we're using webhooks, we can't retrieve history
    // This would need to be implemented with a database or local storage
    return []
  }

  async clearChatHistory(sessionId: string): Promise<boolean> {
    // Since we're using webhooks, we can't clear history
    // This would need to be implemented with a database or local storage
    return true
  }

  isConfigured(): boolean {
    const hasUrl = !!this.config.url
    console.log('Configuration check:', { hasUrl })
    return !!hasUrl
  }

  getConfig(): Partial<ChatConfig> {
    return {
      url: this.config.url ? 'Configured' : 'Not configured'
    }
  }
}

// Export singleton instance
export const n8nChatService = new N8NChatService()

// Export types
export type { ChatMessage, ChatConfig }