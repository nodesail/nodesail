import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import { getRedisClient } from "../redis";
import { userDb } from "../user-db";
import bcrypt from "bcryptjs";

// Mock auth helpers since the external module doesn't exist
const getAuthHelpers = () => {
  return {
    getSessionManager: () => ({
      createSession: async () => ({ success: false, error: 'External auth service not available' })
    }),
    generateSSORedirectUrl: async () => ''
  };
};

const useSecureCookies = process.env.NEXTAUTH_URL?.startsWith('https://')
const isProductionDomain = process.env.NEXTAUTH_URL?.includes('nodesail.com')

// Check admin credentials using environment variables
const checkAdminCredentials = async (email: string, password: string) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  
  // Enhanced debug admin login attempt
  console.log("=== DETAILED ADMIN AUTH DEBUG ===");
  console.log("Input email:", JSON.stringify(email));
  console.log("Input password length:", password?.length);
  console.log("Env admin email:", JSON.stringify(adminEmail));
  console.log("Admin password hash configured:", !!adminPasswordHash);
  console.log("Email match:", email === adminEmail);
  console.log("Password hash exists:", !!adminPasswordHash);
  
  if (!adminEmail || !adminPasswordHash) {
    console.log("Admin auth failed: Missing configuration");
    console.log("=== END DEBUG ===");
    return false;
  }
  
  if (email !== adminEmail) {
    console.log("Admin auth failed: Email mismatch");
    console.log("=== END DEBUG ===");
    return false;
  }
  
  // Simple SHA-256 hash comparison
  const crypto = require('crypto');
  const inputHash = crypto.createHash('sha256').update(password).digest('hex');
  const passwordMatch = inputHash === adminPasswordHash;
  console.log("SHA-256 hash comparison result:", passwordMatch ? "SUCCESS" : "FAILED");
  console.log("=== END DEBUG ===");
  return passwordMatch;
};

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    GithubProvider({
      clientId: process.env.GITHUB_ID as string,
      clientSecret: process.env.GITHUB_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        // Check if credentials are provided
        if (!credentials?.email || !credentials?.password) {
          console.log("Login failed: Missing credentials");
          return null;
        }

        console.log("Authorize function called with email:", credentials.email);

        // First check for admin login using environment variables
        if (await checkAdminCredentials(credentials.email, credentials.password)) {
          console.log("Admin login successful via env variables");
          return {
            id: "admin-env",
            name: process.env.ADMIN_NAME || "Admin",
            email: credentials.email,
            role: "admin",
            emailVerified: new Date()
          };
        }

        try {
          // Find user in database
          const user = await userDb.user.findUnique({
            where: { email: credentials.email }
          });

          // If user not found or has no password
          if (!user || !(user as any).password) {
            return null;
          }

          // Check if user is suspended - return null to block login
          if ((user as any).suspended) {
            console.log(`Login blocked: User ${credentials.email} is suspended`);
            // Return null to fail authentication
            // The error will be handled by the login form as CredentialsSignin
            return null;
          }

          // Verify password
          const passwordMatch = await bcrypt.compare(
            credentials.password,
            (user as any).password
          );

          if (!passwordMatch) {
            return null;
          }

          // Return user data without password
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role || "user",
            emailVerified: user.emailVerified
          };
        } catch (error) {
          console.error("Authentication error:", error);
          return null;
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  events: {
    async signOut({ token }) {
      // Clear Redis cache when user signs out
      if (token?.sub) {
        try {
          const redis = await getRedisClient();
          if (redis) {
            await redis.del(`user_session:${token.sub}`);
            console.log(`Cleared Redis session cache for user: ${token.sub}`);
          }
        } catch (error) {
          console.error("Error clearing Redis session cache:", error);
        }
      }
    },
  },
  callbacks: {
    async session({ session, token, trigger }) {
      // Add user ID to session from token
      if (token && session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as string;
        
        // Skip database lookup for admin-env user (environment variable admin)
        if (token.sub !== 'admin-env') {
          // Check suspension status from database on every session access
          try {
            const user = await userDb.user.findUnique({
              where: { id: token.sub as string },
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                role: true,
                emailVerified: true,
                suspended: true,
              },
            });
            
            if (user) {
              // If user is suspended, return null session to invalidate
              if (user.suspended) {
                console.log(`User ${user.email} is suspended, session invalidated`);
                // Return a minimal session that will be caught by middleware
                return {
                  ...session,
                  user: {
                    ...session.user,
                    suspended: true
                  }
                } as any;
              }
              
              session.user.name = user.name;
              session.user.email = user.email;
              session.user.image = user.image;
              session.user.role = user.role || "user";
            }
          } catch (error) {
            console.error('Error fetching user data:', error);
          }
        } else {
          // For admin-env user, ensure role is preserved from token
          console.log('Admin-env session maintained with role:', token.role);
        }
        
        // Store session in Redis with shared key for SSO
        try {
          const redis = await getRedisClient();
          if (redis) {
            const sessionData = {
              userId: session.user.id,
              email: session.user.email,
              name: session.user.name,
              role: session.user.role,
              image: session.user.image,
              timestamp: Date.now()
            };
            
            await redis.setex(
              `user_session:${session.user.id}`,
              30 * 24 * 60 * 60,  // 30 days in seconds
              JSON.stringify(sessionData)
            );
            
            // Also store by email for SSO lookup
            await redis.setex(
              `user_session_email:${session.user.email}`,
              30 * 24 * 60 * 60,
              JSON.stringify(sessionData)
            );
            
            console.log('✅ Session stored in Redis for SSO');
          }
        } catch (redisError) {
          console.error('❌ Failed to store session in Redis:', (redisError as Error).message);
        }
      }
      return session;
    },
    async jwt({ token, user, account, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.suspended = (user as any).suspended || false;
        
        // For OAuth providers, save profile image to database
        if (account && (account.provider === 'google' || account.provider === 'github') && user.image) {
          try {
            await userDb.user.update({
              where: { id: user.id },
              data: { image: user.image }
            });
            console.log(`OAuth user ${user.email} profile image saved`);
          } catch (error) {
            console.error('Failed to save OAuth profile image:', error);
          }
        }
      }
      
      // On every request, check if user is suspended
      if (token.sub && trigger === 'update') {
        try {
          const user = await userDb.user.findUnique({
            where: { id: token.sub as string },
            select: { suspended: true },
          });
          
          if (user) {
            token.suspended = user.suspended || false;
          }
        } catch (error) {
          console.error('Error checking suspension status:', error);
        }
      }
      
      return token;
    }
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  cookies: {
    sessionToken: {
      name: `${useSecureCookies ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        // Set domain only for production domain to allow subdomain sharing
        // For localhost/local Docker, omit domain to use default (current host)
        ...(isProductionDomain && { 
          domain: '.nodesail.com',
          secure: true
        }),
        secure: useSecureCookies,
      },
    },
    callbackUrl: {
      name: `${useSecureCookies ? '__Secure-' : ''}next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        ...(isProductionDomain && { 
          domain: '.nodesail.com',
          secure: true
        }),
        secure: useSecureCookies,
      },
    },
    csrfToken: {
      name: `${useSecureCookies ? '__Host-' : ''}next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
  },
};