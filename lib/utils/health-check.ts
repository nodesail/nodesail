/**
 * Health check utilities for monitoring external services
 */

export interface HealthCheckResult {
  isHealthy: boolean
  responseTime: number
  error?: string
  statusCode?: number
  timestamp: Date
}

/**
 * Performs a lightweight health check on a URL
 * @param url - The URL to check
 * @param timeoutMs - Timeout in milliseconds (default: 5000)
 * @param method - HTTP method to use (default: 'HEAD')
 * @returns Promise<HealthCheckResult>
 */
export async function performHealthCheck(
  url: string,
  timeoutMs: number = 5000,
  method: 'HEAD' | 'GET' = 'HEAD'
): Promise<HealthCheckResult> {
  const startTime = Date.now()
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
    
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        'User-Agent': 'NodeSail-HealthCheck/1.0'
      }
    })
    
    clearTimeout(timeoutId)
    const endTime = Date.now()
    
    return {
      isHealthy: response.status < 500,
      responseTime: endTime - startTime,
      statusCode: response.status,
      timestamp: new Date()
    }
  } catch (error) {
    const endTime = Date.now()
    
    return {
      isHealthy: false,
      responseTime: endTime - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date()
    }
  }
}

/**
 * Performs multiple health checks with exponential backoff retry
 * @param url - The URL to check
 * @param maxRetries - Maximum number of retries (default: 3)
 * @param initialTimeoutMs - Initial timeout in milliseconds (default: 5000)
 * @returns Promise<HealthCheckResult>
 */
export async function performHealthCheckWithRetry(
  url: string,
  maxRetries: number = 3,
  initialTimeoutMs: number = 5000
): Promise<HealthCheckResult> {
  let lastResult: HealthCheckResult | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const timeoutMs = initialTimeoutMs * Math.pow(1.5, attempt - 1) // Gradual timeout increase
    
    try {
      const result = await performHealthCheck(url, timeoutMs)
      
      if (result.isHealthy) {
        return result
      }
      
      lastResult = result
      
      // If not the last attempt, wait before retrying
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000 // Exponential backoff: 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    } catch (error) {
      lastResult = {
        isHealthy: false,
        responseTime: initialTimeoutMs,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      }
      
      // If not the last attempt, wait before retrying
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  
  return lastResult || {
    isHealthy: false,
    responseTime: initialTimeoutMs,
    error: 'All health check attempts failed',
    timestamp: new Date()
  }
}