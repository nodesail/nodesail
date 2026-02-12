import Redis from 'ioredis';

// Global Redis client instance
let redisClient: Redis | null = null;
let isConnecting = false;

/**
 * Get or create Redis client singleton
 */
export async function getRedisClient(): Promise<Redis | null> {
  // Return existing client if already connected
  if (redisClient) {
    // Check if client is in a good state
    if (redisClient.status === 'ready' || redisClient.status === 'connecting') {
      return redisClient;
    }
    // If client is in a bad state, clean it up
    if (redisClient.status === 'end' || redisClient.status === 'close') {
      console.log('🧹 Cleaning up stale Redis client');
      try {
        redisClient.disconnect(false);
      } catch (e) {
        // Ignore disconnect errors
      }
      redisClient = null;
      isConnecting = false;
    }
  }

  // Prevent multiple simultaneous connection attempts
  if (isConnecting) {
    // Wait for the connection attempt to complete
    let attempts = 0;
    while (isConnecting && attempts < 50) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    // If we have a client now, return it
    if (redisClient && redisClient.status === 'ready') {
      return redisClient;
    }
    // Otherwise, fall through to create a new connection
    if (isConnecting) {
      console.warn('⚠️  Redis: Connection attempt timed out, resetting');
      isConnecting = false;
    }
  }

  // Check if Redis URL is configured
  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    console.warn('⚠️  REDIS_URL not configured - Redis features disabled');
    console.warn('⚠️  Available env vars:', Object.keys(process.env).filter(k => k.includes('REDIS')).join(', ') || 'none');
    return null;
  }

  console.log('🔍 Redis URL configured:', redisUrl.replace(/:[^:@]+@/, ':****@'));

  try {
    isConnecting = true;
    console.log('🔄 Connecting to Redis...');

    // Create Redis client with ioredis - optimized configuration
    const connectTimeout = parseInt(process.env.REDIS_CONNECT_TIMEOUT || '10000');
    const enableReadyCheck = process.env.REDIS_ENABLE_READY_CHECK === 'true';
    const lazyConnect = process.env.REDIS_LAZY_CONNECT === 'true';

    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 10) {
          console.error('❌ Redis: Max reconnection attempts reached');
          return null;
        }
        const delay = Math.min(times * 100, 3000);
        console.log(`🔄 Redis: Reconnecting in ${delay}ms (attempt ${times})`);
        return delay;
      },
      connectTimeout,
      lazyConnect,
      enableReadyCheck,
      enableOfflineQueue: true,
      keepAlive: 30000,
      commandTimeout: 5000,
      // Prevent connection drops
      reconnectOnError: (err) => {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
          return true;
        }
        return false;
      },
    });

    // Error handling
    redisClient.on('error', (err) => {
      console.error('❌ Redis Client Error:', err.message);
    });

    redisClient.on('connect', () => {
      console.log('🔄 Redis: Connection established');
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis: Client ready');
    });

    redisClient.on('reconnecting', () => {
      console.log('🔄 Redis: Reconnecting...');
    });

    redisClient.on('end', () => {
      console.log('⚠️  Redis: Connection closed');
    });

    redisClient.on('close', () => {
      console.log('⚠️  Redis: Connection closed');
      // Reset client on close to prevent reconnection loops
      if (redisClient && redisClient.status === 'end') {
        redisClient = null;
        isConnecting = false;
      }
    });

    // Wait for connection to be ready (skip if lazy connect is enabled)
    if (!lazyConnect) {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Redis connection timeout'));
        }, connectTimeout);

        if (redisClient!.status === 'ready') {
          clearTimeout(timeout);
          resolve();
        } else {
          redisClient!.once('ready', () => {
            clearTimeout(timeout);
            resolve();
          });
          redisClient!.once('error', (err) => {
            clearTimeout(timeout);
            reject(err);
          });
        }
      });
      console.log('✅ Redis connected successfully');
    } else {
      console.log('✅ Redis client created (lazy connect enabled)');
    }
    
    return redisClient;

  } catch (error: any) {
    console.error('❌ Failed to connect to Redis:', error?.message || 'Unknown error');
    if (redisClient) {
      redisClient.disconnect();
      redisClient = null;
    }
    return null;
  } finally {
    isConnecting = false;
  }
}

/**
 * Disconnect Redis client gracefully
 */
export async function disconnectRedis(): Promise<void> {
  if (redisClient && redisClient.status !== 'end') {
    try {
      await redisClient.quit();
      console.log('✅ Redis disconnected');
    } catch (error: any) {
      console.error('❌ Error disconnecting Redis:', error?.message);
    }
    redisClient = null;
  }
}

/**
 * Cache helper functions
 */
export const cache = {
  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    const client = await getRedisClient();
    if (!client) return null;

    try {
      const value = await client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error: any) {
      console.error(`❌ Redis GET error for key "${key}":`, error?.message);
      return null;
    }
  },

  /**
   * Set value in cache with optional TTL (in seconds)
   * Default TTL increased to 1 hour for better performance
   */
  async set(key: string, value: any, ttl: number = 3600): Promise<boolean> {
    const client = await getRedisClient();
    if (!client) return false;

    try {
      const serialized = JSON.stringify(value);
      await client.setex(key, ttl, serialized);
      return true;
    } catch (error: any) {
      console.error(`❌ Redis SET error for key "${key}":`, error?.message);
      return false;
    }
  },

  /**
   * Delete key from cache
   */
  async del(key: string): Promise<boolean> {
    const client = await getRedisClient();
    if (!client) return false;

    try {
      await client.del(key);
      return true;
    } catch (error: any) {
      console.error(`❌ Redis DEL error for key "${key}":`, error?.message);
      return false;
    }
  },

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    const client = await getRedisClient();
    if (!client) return false;

    try {
      const result = await client.exists(key);
      return result === 1;
    } catch (error: any) {
      console.error(`❌ Redis EXISTS error for key "${key}":`, error?.message);
      return false;
    }
  },

  /**
   * Set expiration on key (in seconds)
   */
  async expire(key: string, seconds: number): Promise<boolean> {
    const client = await getRedisClient();
    if (!client) return false;

    try {
      await client.expire(key, seconds);
      return true;
    } catch (error: any) {
      console.error(`❌ Redis EXPIRE error for key "${key}":`, error?.message);
      return false;
    }
  },

  /**
   * Get all keys matching pattern
   */
  async keys(pattern: string): Promise<string[]> {
    const client = await getRedisClient();
    if (!client) return [];

    try {
      return await client.keys(pattern);
    } catch (error: any) {
      console.error(`❌ Redis KEYS error for pattern "${pattern}":`, error?.message);
      return [];
    }
  },

  /**
   * Clear all keys matching pattern
   */
  async clearPattern(pattern: string): Promise<number> {
    const client = await getRedisClient();
    if (!client) return 0;

    try {
      const keys = await client.keys(pattern);
      if (keys.length === 0) return 0;

      await client.del(keys);
      return keys.length;
    } catch (error: any) {
      console.error(`❌ Redis CLEAR PATTERN error for "${pattern}":`, error?.message);
      return 0;
    }
  },
};

// Don't initialize Redis on module load in Docker environments
// Let it initialize lazily when first accessed
// This ensures environment variables are fully loaded first
