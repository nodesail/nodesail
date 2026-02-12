import { getRedisClient } from '@/lib/redis';

/**
 * Server-side logout cleanup utility
 * Clears all session-related data from Redis and other caches
 */
export async function performLogoutCleanup(userId: string) {
  try {
    console.log(`Performing logout cleanup for user: ${userId}`);
    
    const redis = await getRedisClient();
    if (!redis) {
      console.warn('Redis not available for logout cleanup');
      return { success: true };
    }
    
    // Clear user session cache
    await redis.del(`user_session:${userId}`);
    
    // Clear any other user-related caches (add more as needed)
    const keysToDelete = [
      `user_session:${userId}`,
      `user_cache:${userId}`,
      `user_preferences:${userId}`,
      // Add any other Redis keys that should be cleared on logout
    ];
    
    // Delete all keys in parallel
    const deletePromises = keysToDelete.map(key => 
      redis.del(key).catch(error => 
        console.warn(`Failed to delete Redis key ${key}:`, error)
      )
    );
    
    await Promise.all(deletePromises);
    
    console.log(`Logout cleanup completed for user: ${userId}`);
    return { success: true };
  } catch (error: any) {
    console.error(`Logout cleanup failed for user ${userId}:`, error);
    return { success: false, error: error?.message };
  }
}

/**
 * Clear all NextAuth session tokens from Redis
 * This is a more aggressive cleanup that clears all session-related data
 */
export async function clearAllUserSessions(userId: string) {
  try {
    const redis = await getRedisClient();
    if (!redis) {
      console.warn('Redis not available for session cleanup');
      return { success: true, clearedKeys: 0 };
    }
    
    // Get all keys that match the user pattern
    const pattern = `*${userId}*`;
    const keys = await redis.keys(pattern);
    
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`Cleared ${keys.length} session keys for user: ${userId}`);
    }
    
    return { success: true, clearedKeys: keys.length };
  } catch (error: any) {
    console.error(`Failed to clear all sessions for user ${userId}:`, error);
    return { success: false, error: error?.message };
  }
}