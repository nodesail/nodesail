/**
 * Cross-Database Utilities
 * 
 * Utility functions to handle operations that span both user and business databases
 */

import { userDb, type User } from './user-db';
import { businessDb } from './db';

/**
 * Get user by ID from user database
 */
export async function getUserById(userId: string): Promise<User | null> {
  try {
    console.log('Fetching user by ID:', userId);
    const user = await userDb.user.findUnique({
      where: { id: userId },
    });
    
    if (!user) {
      console.warn('User not found in database:', userId);
    } else {
      console.log('User found:', { id: user.id, email: user.email, name: user.name });
    }
    
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

/**
 * Get user by email from user database
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    return await userDb.user.findUnique({
      where: { email: email },
    });
  } catch (error) {
    console.error('Error fetching user by email:', error);
    return null;
  }
}

/**
 * Get services for a user with user information included
 */
export async function getServicesWithUser(userId: string) {
  try {
    const [user, services] = await Promise.all([
      userDb.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true },
      }),
      businessDb.service.findMany({
        where: { userId: userId },
        include: {
          serviceType: true,
        },
      }),
    ]);

    return {
      user,
      services: services.map(service => ({
        ...service,
        user,
      })),
    };
  } catch (error) {
    console.error('Error fetching services with user:', error);
    throw error;
  }
}

/**
 * Get pricing plans for a user with user information included
 */
export async function getPricingPlansWithUser(userId: string) {
  try {
    const [user, pricingPlans] = await Promise.all([
      userDb.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true },
      }),
      businessDb.pricingPlan.findMany({
        where: { userId: userId },
      }),
    ]);

    return {
      user,
      pricingPlans: pricingPlans.map(plan => ({
        ...plan,
        user,
      })),
    };
  } catch (error) {
    console.error('Error fetching pricing plans with user:', error);
    throw error;
  }
}

/**
 * Log system activity (business database) with optional user reference
 */
export async function logSystemActivity({
  level,
  source,
  message,
  details,
  userId,
}: {
  level: string;
  source: string;
  message: string;
  details?: string;
  userId?: string;
}) {
  try {
    return await businessDb.systemLog.create({
      data: {
        level,
        source,
        message,
        details,
        userId,
      },
    });
  } catch (error) {
    console.error('Error logging system activity:', error);
    throw error;
  }
}

/**
 * Get system logs with user information
 */
export async function getSystemLogsWithUsers(limit: number = 50) {
  try {
    const logs = await businessDb.systemLog.findMany({
      take: limit,
      orderBy: { timestamp: 'desc' },
    });

    // Get unique user IDs
    const userIds = [...new Set(logs.map(log => log.userId).filter(Boolean))] as string[];
    
    // Fetch users in batch
    const users = await userDb.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true },
    });

    // Create user lookup map
    const userMap = new Map(users.map(user => [user.id, user]));

    // Combine logs with user data
    return logs.map(log => ({
      ...log,
      user: log.userId ? userMap.get(log.userId) || null : null,
    }));
  } catch (error) {
    console.error('Error fetching system logs with users:', error);
    throw error;
  }
}

/**
 * Create a new service for a user (ensures user exists)
 */
export async function createServiceForUser(userId: string, serviceData: {
  name: string;
  status: string;
  plan: string;
  icon?: string;
  expiresAt: Date;
  resource?: any;
  serviceTypeId: string;
}) {
  try {
    // Verify user exists
    const user = await getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create service in business database
    return await businessDb.service.create({
      data: {
        ...serviceData,
        userId,
        resource: serviceData.resource || {},
      },
      include: {
        serviceType: true,
      },
    });
  } catch (error) {
    console.error('Error creating service for user:', error);
    throw error;
  }
}

/**
 * Batch get users by IDs (for performance)
 */
export async function getUsersByIds(userIds: string[]) {
  try {
    if (userIds.length === 0) return [];
    
    return await userDb.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true, role: true },
    });
  } catch (error) {
    console.error('Error fetching users by IDs:', error);
    return [];
  }
}