import { NextRequest, NextResponse } from 'next/server';
import { systemLogger } from '@/lib/logger';

/**
 * Middleware for logging API requests
 * @param req The incoming request
 * @param res The response handler function
 */
export async function apiLogger(
  req: NextRequest,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const start = Date.now();
  const url = new URL(req.url);
  const method = req.method;
  const path = url.pathname;
  
  // Log the request
  await systemLogger.info(
    `API Request: ${method} ${path}`,
    `Query: ${url.search || 'none'}`
  );
  
  try {
    // Process the request
    const response = await handler();
    
    // Calculate response time
    const duration = Date.now() - start;
    
    // Log successful response
    await systemLogger.info(
      `API Response: ${method} ${path} - ${response.status}`,
      `Duration: ${duration}ms`
    );
    
    return response;
  } catch (error) {
    // Calculate response time even for errors
    const duration = Date.now() - start;
    
    // Log the error
    await systemLogger.error(
      `API Error: ${method} ${path}`,
      `Error: ${error instanceof Error ? error.message : String(error)}\nDuration: ${duration}ms`
    );
    
    // Re-throw to let the API route handle the error
    throw error;
  }
}

export default apiLogger; 