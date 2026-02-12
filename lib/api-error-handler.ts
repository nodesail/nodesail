import { NextResponse } from 'next/server';

/**
 * Centralized API error handler
 * Logs detailed errors server-side but returns generic messages to clients
 */

export interface ApiErrorOptions {
  context?: string;
  statusCode?: number;
  logError?: boolean;
}

/**
 * Handle API errors consistently across all endpoints
 * @param error - The error object
 * @param options - Configuration options
 * @returns NextResponse with generic error message
 */
export function handleApiError(
  error: unknown,
  options: ApiErrorOptions = {}
): NextResponse {
  const {
    context = 'API',
    statusCode = 500,
    logError = true,
  } = options;

  // Log detailed error server-side only
  if (logError) {
    console.error(`[${context}] Error:`, error);
    
    // Log stack trace only in development
    if (process.env.NODE_ENV === 'development' && error instanceof Error) {
      console.error(`[${context}] Stack:`, error.stack);
    }
  }

  // Return generic error message to client
  const errorMessage = getGenericErrorMessage(statusCode);
  
  return NextResponse.json(
    { error: errorMessage },
    { status: statusCode }
  );
}

/**
 * Get generic error message based on status code
 */
function getGenericErrorMessage(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'Invalid request';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'Resource not found';
    case 409:
      return 'Conflict';
    case 500:
    default:
      return 'Internal server error';
  }
}

/**
 * Handle database errors specifically
 */
export function handleDatabaseError(
  error: unknown,
  context: string = 'Database'
): NextResponse {
  console.error(`[${context}] Database error:`, error);
  
  if (process.env.NODE_ENV === 'development' && error instanceof Error) {
    console.error(`[${context}] Stack:`, error.stack);
  }

  return NextResponse.json(
    { error: 'Database operation failed' },
    { status: 500 }
  );
}

/**
 * Create a new NextResponse with error (for use with new NextResponse())
 */
export function createErrorResponse(
  error: unknown,
  options: ApiErrorOptions = {}
): Response {
  const {
    context = 'API',
    statusCode = 500,
    logError = true,
  } = options;

  if (logError) {
    console.error(`[${context}] Error:`, error);
    
    if (process.env.NODE_ENV === 'development' && error instanceof Error) {
      console.error(`[${context}] Stack:`, error.stack);
    }
  }

  const errorMessage = getGenericErrorMessage(statusCode);
  
  return new NextResponse(
    JSON.stringify({ error: errorMessage }),
    {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    }
  );
}
