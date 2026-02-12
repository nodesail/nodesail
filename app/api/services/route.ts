import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { businessDb } from '@/lib/db';
import { getUserById, createServiceForUser } from '@/lib/cross-db-utils';
import { getUserServicesOptimized, monitorQueryPerformance } from '@/lib/db-query-optimizer';
import { authOptions } from '@/lib/auth';

// GET /api/services - Get all services
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated
    if (!session || !session.user) {
      console.log('Unauthorized attempt to view services');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const serviceTypeId = searchParams.get('serviceTypeId');
    
    // Build query object for Prisma
    const queryOptions: any = {
      include: {
        serviceType: true
      },
      orderBy: {
        createdAt: 'desc' as const
      }
    };
    
    // For admin users, allow filtering by specific user ID
    if (session.user.role === 'admin') {
      // Build where clause
      const whereClause: any = {};
      
      // If userId is specified, filter by that
      if (userId) {
        whereClause.userId = userId;
      }
      
      // If serviceTypeId is specified, filter by that
      if (serviceTypeId) {
        whereClause.serviceTypeId = serviceTypeId;
      }
      
      // Only add the where clause if we have filters
      if (Object.keys(whereClause).length > 0) {
        queryOptions.where = whereClause;
      }
      
      console.log('Admin getting services with query:', queryOptions);
      const services = await businessDb.service.findMany(queryOptions);
      console.log(`Found ${services.length} services for admin`);
      
      // Get user information for each service
      const userIds = [...new Set(services.map(s => s.userId))];
      const { getUsersByIds } = await import('@/lib/cross-db-utils');
      const users = await getUsersByIds(userIds);
      const userMap = new Map(users.map(u => [u.id, u]));
      
      const servicesWithUsers = services.map(service => ({
        ...service,
        user: userMap.get(service.userId) || null
      }));
      
      return NextResponse.json(servicesWithUsers);
    } else {
      // Regular users can only see their own services - use optimized query
      try {
        console.log('Attempting optimized query for user:', session.user.id);
        const optimizedServices = await monitorQueryPerformance(
          'getUserServicesOptimized',
          () => getUserServicesOptimized(session.user.id)
        );
        
        console.log(`Optimized query returned ${optimizedServices.length} services`);
        
        // Get user information
        const user = await getUserById(session.user.id);
        const servicesWithUser = optimizedServices.map(service => ({
          ...service,
          user
        }));
        
        console.log('Returning optimized services with user info');
        return NextResponse.json(servicesWithUser);
      } catch (optimizedError) {
        console.error('Optimized user services query failed, falling back:', optimizedError);
        console.error('Error details:', optimizedError instanceof Error ? optimizedError.message : 'Unknown error');
        // Fallback to standard query
      }
      
      // Fallback: Regular users can only see their own services
      console.log('Using fallback query for user services');
      queryOptions.where = { userId: session.user.id };
      
      // Add service type filter if specified
      if (serviceTypeId) {
        queryOptions.where.serviceTypeId = serviceTypeId;
      }
      
      console.log('User getting their services with query:', queryOptions);
      console.log('Session user ID:', session.user.id);
      console.log('Session user details:', {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name
      });
      
      const services = await businessDb.service.findMany(queryOptions);
      console.log(`Found ${services.length} services for user ${session.user.id}`);
      
      if (services.length > 0) {
        console.log('Sample service userIds:', services.slice(0, 3).map(s => ({
          serviceId: s.id,
          serviceName: s.name,
          userId: s.userId
        })));
      }
      
      // Get user information
      const user = await getUserById(session.user.id);
      const servicesWithUser = services.map(service => ({
        ...service,
        user: user ? { id: user.id, name: user.name, email: user.email } : null
      }));
      
      return NextResponse.json(servicesWithUser);
    }
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/services - Create a new service
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and an admin
    if (!session || !session.user || session.user.role !== 'admin') {
      console.log('Unauthorized service creation attempt', session?.user);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    console.log('Received service creation request:', body);
    
    // Validate required fields
    if (!body.name || !body.userId) {
      console.log('Missing required fields:', { 
        name: body.name, 
        userId: body.userId
      });
      return NextResponse.json(
        { error: 'Name and userId are required fields' }, 
        { status: 400 }
      );
    }

    // Check if target user is verified (admins can create services for verified users only)
    const targetUser = await getUserById(body.userId);
    if (!targetUser) {
      return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
    }

    if (targetUser.suspended) {
      return NextResponse.json({ 
        error: 'Cannot create service for suspended user' 
      }, { status: 403 });
    }

    if (!targetUser.emailVerified && !targetUser.verified) {
      return NextResponse.json({ 
        error: 'Target user must verify their email or be manually verified before services can be created' 
      }, { status: 403 });
    }
    
    // Handle custom service type
    let serviceTypeId = body.serviceTypeId;
    
    // If serviceTypeId is 'custom', we need to create a default service type or use an existing one
    if (serviceTypeId === 'custom') {
      // Check if a default custom service type already exists
      const customType = await businessDb.serviceType.findFirst({
        where: {
          name: 'Custom'
        }
      });
      
      if (customType) {
        // Use existing custom service type
        serviceTypeId = customType.id;
      } else {
        // Create a new custom service type
        const newCustomType = await businessDb.serviceType.create({
          data: {
            name: 'Custom',
            description: 'Custom service type',
            icon: 'Globe',
            plans: ['basic']
          }
        });
        
        serviceTypeId = newCustomType.id;
      }
    }
    
    // Use provided expiresAt or calculate based on default
    const expiresAt = body.expiresAt 
      ? new Date(body.expiresAt) 
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('Creating service with expiration:', expiresAt);
    
    // Process custom fields if provided
    const metadata = body.customFields ? { customFields: body.customFields } : {};
    
    // Combine resource data
    const resource = {
      ...(body.resource || {}),
      ...metadata,
      // Store typeDisplay in resource if provided
      typeDisplay: body.typeDisplay || body.type || 'Custom',
      // Always include validity period in resource
      validityPeriod: body.resource?.validityPeriod || '30 days'
    };
    
    // Create the service in the database using cross-db utility
    try {
      const newService = await createServiceForUser(body.userId, {
        name: body.name,
        status: body.status || 'active',
        plan: body.plan || 'basic',
        icon: body.icon || null,
        resource: resource,
        expiresAt,
        serviceTypeId: serviceTypeId
      });
      
      // Get user information to include in response
      const user = await getUserById(body.userId);
      const serviceWithUser = {
        ...newService,
        user: user ? { id: user.id, name: user.name, email: user.email } : null
      };
      
      console.log('Successfully created service:', serviceWithUser);
      
      return NextResponse.json(serviceWithUser, { status: 201 });
    } catch (dbError) {
      console.error('Database error creating service:', dbError);
      return NextResponse.json({ 
        error: 'Database error: ' + (dbError instanceof Error ? dbError.message : 'Unknown database error') 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
} 