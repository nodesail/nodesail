/**
 * System Logger utility for Nodesail
 * This provides a standardized way to create logs across the application
 */
import prisma from '@/lib/prisma';
import { getSession } from 'next-auth/react';

// Log level types
export type LogLevel = 'info' | 'warning' | 'error' | 'debug';

// Valid log sources
export type LogSource = 'login' | 'register' | 'database' | 'password' | 'services' | 'system' | 'other';

// Interface for log entry
export interface LogEntry {
  level: LogLevel;
  source: LogSource;
  message: string;
  details?: string;
}

/**
 * Main logger class
 */
class Logger {
  private source: LogSource;

  /**
   * Create a new logger instance
   * @param source The source of the logs (e.g., 'login', 'register', 'database')
   */
  constructor(source: string) {
    // Validate source and map to valid LogSource type
    if (['login', 'register', 'database', 'password', 'services'].includes(source)) {
      this.source = source as LogSource;
    } else {
      // Default to 'other' for unrecognized sources
      this.source = 'other';
    }
  }

  /**
   * Log an info message
   * @param message The log message
   * @param details Optional details
   */
  async info(message: string, details?: string): Promise<void> {
    await this.log('info', message, details);
  }

  /**
   * Log a warning message
   * @param message The log message
   * @param details Optional details
   */
  async warning(message: string, details?: string): Promise<void> {
    await this.log('warning', message, details);
  }

  /**
   * Log an error message
   * @param message The log message
   * @param error Optional error object or details
   */
  async error(message: string, error?: Error | string): Promise<void> {
    const details = error instanceof Error
      ? `${error.message}\n${error.stack || ''}`
      : error;
    await this.log('error', message, details);
  }

  /**
   * Log a debug message
   * @param message The log message
   * @param details Optional details
   */
  async debug(message: string, details?: string): Promise<void> {
    // Only log debug messages in development environment or if explicitly enabled
    if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEBUG_LOGS === 'true') {
      await this.log('debug', message, details);
    }
  }

  /**
   * Create a log entry
   * @param level Log level
   * @param message Log message
   * @param details Optional details
   */
  private async log(level: LogLevel, message: string, details?: string): Promise<void> {
    const logEntry: LogEntry = {
      level,
      source: this.source,
      message,
      details
    };

    // In development, always log to console
    this.consoleLog(logEntry);

    try {
      // Try to use API as primary method
      await this.sendLogToApi(logEntry);
    } catch (apiError) {
      console.error('Failed to send log to API:', apiError);
      
      // Try to store in database as fallback
      try {
        await this.storeLogInDatabase(logEntry);
      } catch (dbError) {
        console.error('Failed to store log in database:', dbError);
        // At least we have console output
      }
    }
  }

  /**
   * Output log to console with appropriate styling
   */
  private consoleLog(logEntry: LogEntry): void {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${logEntry.level.toUpperCase()}] [${logEntry.source}]:`;
    
    switch (logEntry.level) {
      case 'info':
        console.info(`${prefix} ${logEntry.message}`);
        break;
      case 'warning':
        console.warn(`${prefix} ${logEntry.message}`);
        break;
      case 'error':
        console.error(`${prefix} ${logEntry.message}`);
        break;
      case 'debug':
        console.debug(`${prefix} ${logEntry.message}`);
        break;
    }
    
    if (logEntry.details) {
      console.log(`Details: ${logEntry.details}`);
    }
  }

  /**
   * Store log in database using Prisma
   */
  private async storeLogInDatabase(logEntry: LogEntry): Promise<void> {
    try {
      // Don't attempt database operations during server-side rendering
      if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
        return;
      }

      // Get the current user ID if available
      let userId: string | null = null;
      try {
        if (typeof window !== 'undefined') {
          const session = await getSession();
          userId = session?.user?.id || null;
        }
      } catch {
        // Fail silently if we can't get the session
      }

      // TEMPORARY WORKAROUND: Check if SystemLog model exists in Prisma client
      if (typeof (prisma as any).systemLog !== 'undefined') {
        // Store in database using safe casting to any
        await (prisma as any).systemLog.create({
          data: {
            level: logEntry.level,
            source: logEntry.source,
            message: logEntry.message,
            details: logEntry.details,
            userId: userId
          }
        });
      } else {
        // If SystemLog doesn't exist in Prisma, throw error to fallback to API
        throw new Error('SystemLog model not available in Prisma client');
      }
    } catch (error) {
      // Re-throw for the parent method to handle
      throw error;
    }
  }

  /**
   * Send log to API endpoint
   */
  private async sendLogToApi(logEntry: LogEntry): Promise<void> {
    try {
      // Don't attempt API call during server-side rendering
      if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
        return;
      }

      const response = await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(logEntry),
      });

      if (!response.ok) {
        throw new Error(`Failed to send log: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      // Re-throw for the parent method to handle
      throw error;
    }
  }
}

/**
 * Create a new logger for a specific source
 * @param source The source of the logs
 * @returns A new logger instance
 */
export function createLogger(source: string): Logger {
  return new Logger(source);
}

/**
 * Global system logger instance
 */
export const systemLogger = createLogger('system');

/**
 * Export default logger
 */
export default Logger; 