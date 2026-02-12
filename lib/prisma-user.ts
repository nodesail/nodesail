import { PrismaClient } from '@/generated/user-client';

// Create a singleton Prisma client instance for user database
const userPrismaClientSingleton = () => {
  const databaseUrl = process.env.USER_DATABASE_URL;
  
  if (!databaseUrl) {
    console.warn('⚠️  USER_DATABASE_URL environment variable is not set - using fallback');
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
  console.log('🔧 Initializing User Database (USER_DATABASE_URL)');
  console.log(`👤 User DB: ${dbInfo}`);
  console.log(`🔗 User DB pool size: ${poolSize}`);
  
  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: optimizedUrl,
      },
    },
  });

  // Log connection status
  client.$connect()
    .then(() => {
      console.log('✅ User Database connected successfully');
      console.log(`🔗 User DB pool: ${poolSize} connections active`);
    })
    .catch((err) => {
      console.error('❌ User Database connection failed:', err.message);
    });

  return client;
};

declare global {
  var userPrisma: undefined | ReturnType<typeof userPrismaClientSingleton>;
}

// Lazy initialization - only create client when first accessed
let _prismaUser: ReturnType<typeof userPrismaClientSingleton> | null = null;

export const getPrismaUser = () => {
  if (!_prismaUser) {
    _prismaUser = globalThis.userPrisma ?? userPrismaClientSingleton();
    if (process.env.NODE_ENV !== 'production') globalThis.userPrisma = _prismaUser;
  }
  return _prismaUser;
};

// For backward compatibility, export as prismaUser using Proxy for lazy initialization
export const prismaUser = new Proxy({} as ReturnType<typeof userPrismaClientSingleton>, {
  get(target, prop) {
    return getPrismaUser()[prop as keyof ReturnType<typeof userPrismaClientSingleton>];
  }
});

export default prismaUser;
