import { PrismaClient } from '../generated/business-client';

// Create a singleton Prisma client instance for business database
const businessPrismaClientSingleton = () => {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.warn('⚠️  DATABASE_URL environment variable is not set - using fallback');
    // Return a client that will fail gracefully
    return new PrismaClient({
      log: ['error'],
      datasources: {
        db: {
          url: 'postgresql://localhost:5432/fallback',
        },
      },
    });
  }
  
  // Optimize connection for better connection management
  const poolSize = process.env.NODE_ENV === 'production' ? 25 : 15;
  const optimizedUrl = `${databaseUrl}?connection_limit=${poolSize}&pool_timeout=30&connect_timeout=10&prepared_statements=true&statement_cache_size=100&pgbouncer=false`;
  
  // Extract database info for logging (hide password)
  const dbInfo = databaseUrl.replace(/:[^:@]+@/, ':****@');
  console.log('🔧 Initializing Business Database (DATABASE_URL)');
  console.log(`📊 Business DB: ${dbInfo}`);
  console.log(`🔗 Business DB pool size: ${poolSize}`);
  
  // Determine log level based on environment
  const logLevel = process.env.LOG_LEVEL || 'info';
  const prismaLogConfig: any[] = ['error'];
  
  if (logLevel === 'debug') {
    prismaLogConfig.push({ level: 'query', emit: 'event' });
    prismaLogConfig.push({ level: 'info', emit: 'event' });
    prismaLogConfig.push('warn');
  } else if (process.env.NODE_ENV === 'development') {
    prismaLogConfig.push('warn');
  }
  
  const client = new PrismaClient({
    log: prismaLogConfig,
    datasources: {
      db: {
        url: optimizedUrl,
      },
    },
  });

  // Log database events in debug mode
  if (logLevel === 'debug') {
    (client as any).$on('query', (e: any) => {
      console.log(`[DB Query] ${e.query} | Duration: ${e.duration}ms`);
    });
    
    (client as any).$on('info', (e: any) => {
      console.log(`[DB Info] ${e.message}`);
    });
  }

  // Log connection status
  client.$connect()
    .then(() => {
      console.log('✅ Business Database connected successfully');
      console.log(`🔗 Business DB pool: ${poolSize} connections active`);
    })
    .catch((err) => {
      console.error('❌ Business Database connection failed:', err.message);
    });

  console.log('✅ Prisma client initialized (cache invalidation via extensions)');

  return client;
};

declare global {
  var businessPrisma: undefined | ReturnType<typeof businessPrismaClientSingleton>;
}

// Eager initialization - create client immediately on module load
const _db = globalThis.businessPrisma ?? businessPrismaClientSingleton();
if (process.env.NODE_ENV !== 'production') globalThis.businessPrisma = _db;

// Export with Proxy for consistency
export const db = new Proxy({} as ReturnType<typeof businessPrismaClientSingleton>, {
  get(target, prop) {
    return _db[prop as keyof ReturnType<typeof businessPrismaClientSingleton>];
  }
});

// Export business database client as both 'db' and 'businessDb' for clarity
export const businessDb = db; 