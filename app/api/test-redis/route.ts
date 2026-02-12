import { NextResponse } from 'next/server';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
  try {
    console.log('🧪 Testing Redis connection...');
    
    const redis = await getRedisClient();
    
    if (!redis) {
      return NextResponse.json({
        success: false,
        message: 'Redis not configured'
      }, { status: 503 });
    }

    // Test PING
    const pong = await redis.ping();
    console.log('✅ Redis PING:', pong);

    // Test SET/GET
    const testKey = 'test:connection:' + Date.now();
    await redis.set(testKey, 'success', 'EX', 60);
    const value = await redis.get(testKey);
    console.log('✅ Redis SET/GET:', value);

    // Get Redis info
    const info = await redis.info('server');
    const version = info.match(/redis_version:([^\r\n]+)/)?.[1] || 'unknown';

    return NextResponse.json({
      success: true,
      message: 'Redis connection successful',
      ping: pong,
      testValue: value,
      version: version,
      status: redis.status
    });

  } catch (error: any) {
    console.error('❌ Redis test failed:', error);
    return NextResponse.json({
      success: false,
      message: 'Redis connection failed'
    }, { status: 500 });
  }
}
