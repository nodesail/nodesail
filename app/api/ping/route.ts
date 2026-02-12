import { NextResponse } from 'next/server';

/**
 * Lightweight ping endpoint for basic health checks
 * No database connection - just confirms the server is responding
 * Use this for frequent monitoring instead of /health
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    cache: {
      system: 'auto-invalidation-enabled',
      redis: process.env.REDIS_URL ? 'configured' : 'not-configured',
    }
  }, {
    status: 200,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
}
