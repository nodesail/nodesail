// This file is kept for backward compatibility
// Import and re-export the shared business database client
import { db } from './db';

// Re-export the shared client to maintain compatibility
export const prisma = db;
export default prisma;

// Helper functions remain for compatibility
export async function ensureClientReady(client: any, retries = 3): Promise<boolean> {
  for (let i = 0; i < retries; i++) {
    try {
      // Test connection with a simple query (no explicit connect/disconnect)
      await client.$queryRaw`SELECT 1 as test`;
      // Only log on first attempt or in development
      if (i === 0 || process.env.NODE_ENV !== 'production') {
        console.log(`Prisma: Connection verified (attempt ${i + 1})`);
      }
      return true;
    } catch (error) {
      // Only log warnings in development or on final attempt
      if (process.env.NODE_ENV !== 'production' || i === retries - 1) {
        console.warn(`Prisma: Connection attempt ${i + 1} failed`);
      }
      
      if (i === retries - 1) {
        console.error('Prisma: All connection attempts failed');
        return false;
      }
      
      // Wait before retry with exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  return false;
}

// Helper function to ensure connection is established
export async function ensureConnection(retries = 3) {
  return await ensureClientReady(prisma, retries);
}

// Helper function for graceful disconnection (for compatibility)
export async function safeDisconnect() {
  // Don't disconnect the shared singleton client
  console.log('Prisma: Using shared client - disconnect handled globally');
} 