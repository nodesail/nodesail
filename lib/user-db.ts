import { PrismaClient as UserPrismaClient } from '../generated/user-client';

// Create a singleton Prisma client instance for user database
const userPrismaClientSingleton = () => {
  const userDatabaseUrl = process.env.USER_DATABASE_URL;
  
  if (!userDatabaseUrl) {
    console.warn('⚠️  USER_DATABASE_URL environment variable is not set - using fallback');
    // During build time, return a mock client
    return new UserPrismaClient({
      log: ['error'],
      datasources: {
        db: {
          url: 'postgresql://mock:mock@localhost:5432/mock',
        },
      },
    });
  }

  // Optimize connection for better connection management
  const poolSize = process.env.NODE_ENV === 'production' ? 25 : 15;
  const optimizedUrl = `${userDatabaseUrl}?connection_limit=${poolSize}&pool_timeout=30&connect_timeout=10&prepared_statements=true&statement_cache_size=100&pgbouncer=false`;
  
  // Extract database info for logging (hide password)
  const dbInfo = userDatabaseUrl.replace(/:[^:@]+@/, ':****@');
  console.log('🔧 Initializing User Database (USER_DATABASE_URL)');
  console.log(`👤 User DB: ${dbInfo}`);
  console.log(`🔗 User DB pool size: ${poolSize}`);
  
  const client = new UserPrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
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

  console.log('✅ User Prisma client initialized');

  return client;
};

declare global {
  var userPrisma: undefined | ReturnType<typeof userPrismaClientSingleton>;
}

// Eager initialization - create client immediately like Business DB
const _userDb = globalThis.userPrisma ?? userPrismaClientSingleton();
if (process.env.NODE_ENV !== 'production') globalThis.userPrisma = _userDb;

// Export with Proxy for consistency with Business DB pattern
export const userDb = new Proxy({} as ReturnType<typeof userPrismaClientSingleton>, {
  get(target, prop) {
    return _userDb[prop as keyof ReturnType<typeof userPrismaClientSingleton>];
  }
});

// Export types for user database
export type { User, Account, Session, VerificationToken, DomainRequest } from '../generated/user-client';