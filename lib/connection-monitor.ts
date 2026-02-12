import { db } from './db';

export async function checkConnectionHealth() {
  try {
    // Basic connectivity test
    const startTime = Date.now();
    await db.$queryRaw`SELECT 1 as test`;
    const responseTime = Date.now() - startTime;
    
    // Get connection info (if available)
    let connectionInfo = {};
    try {
      const [result] = await db.$queryRaw<Array<{ 
        total_connections: number, 
        active_connections: number,
        idle_connections: number,
        max_connections: number 
      }>>`
        SELECT 
          (SELECT count(*) FROM pg_stat_activity) as total_connections,
          (SELECT count(*) FROM pg_stat_activity WHERE state = 'active') as active_connections,
          (SELECT count(*) FROM pg_stat_activity WHERE state = 'idle') as idle_connections,
          (SELECT setting::int FROM pg_settings WHERE name = 'max_connections') as max_connections
      `;
      
      if (result) {
        connectionInfo = result;
      }
    } catch (error: any) {
      console.warn('Could not fetch detailed connection info:', error?.message || 'Unknown error');
    }
    
    return {
      status: 'healthy',
      responseTime,
      timestamp: new Date().toISOString(),
      connectionInfo
    };
  } catch (error: any) {
    return {
      status: 'unhealthy',
      error: error?.message || 'Unknown error',
      timestamp: new Date().toISOString()
    };
  }
}

export async function getConnectionPoolStatus() {
  // This would need to be implemented based on your PostgreSQL setup
  // For now, return basic status
  return {
    poolSize: process.env.NODE_ENV === 'production' ? 15 : 10,
    environment: process.env.NODE_ENV,
    databaseUrl: process.env.DATABASE_URL ? 'configured' : 'not configured'
  };
}