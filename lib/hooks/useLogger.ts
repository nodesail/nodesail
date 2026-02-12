import { useMemo } from 'react';
import { createLogger } from '@/lib/logger';
import type { LogLevel } from '@/lib/logger';

/**
 * Hook for using the application logger within components
 * 
 * @param source The log source category - should be one of: 'login', 'register', 'database', 'password', 'services'
 * @returns Logger instance for the specified source
 */
export default function useLogger(source: string) {
  const logger = useMemo(() => createLogger(source), [source]);

  return {
    info: (message: string, details?: string) => logger.info(message, details),
    warning: (message: string, details?: string) => logger.warning(message, details),
    error: (message: string, error?: Error | string) => logger.error(message, error),
    debug: (message: string, details?: string) => logger.debug(message, details),
    log: (level: LogLevel, message: string, details?: string) => {
      switch (level) {
        case 'info':
          return logger.info(message, details);
        case 'warning':
          return logger.warning(message, details);
        case 'error':
          return logger.error(message, details as Error | string | undefined);
        case 'debug':
          return logger.debug(message, details);
        default:
          return logger.info(message, details);
      }
    }
  };
} 