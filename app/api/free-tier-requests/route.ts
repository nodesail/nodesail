import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { businessDb } from '@/lib/db';
import { createServiceForUser } from '@/lib/cross-db-utils';
import { invalidateUserServicesCache } from '@/lib/db-query-optimizer';

// GET - Fetch free tier requests (admin only)
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: any = {};
    
    // Regular users can only see their own requests
    if (session.user.role !== 'admin') {
      where.userId = session.user.id;
    }

    // Filter by status if provided
    if (status) {
      where.status = status;
    }

    const requests = await businessDb.tierRequest.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error('Error fetching free tier requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch requests' },
      { status: 500 }
    );
  }
}

// POST - Create a new free tier request
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user exists in the database before proceeding
    const { getUserById } = await import('@/lib/cross-db-utils');
    const userExists = await getUserById(session.user.id);
    
    if (!userExists) {
      console.error('Session user not found in database:', {
        sessionUserId: session.user.id,
        sessionUserEmail: session.user.email,
        sessionUserName: session.user.name
      });
      return NextResponse.json(
        { error: 'Your user account could not be found. Please log out and log back in.' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { applicationId, applicationName, validityDays, serverConfigurationId, serverConfigName } = body;

    // Validate required fields - serverConfigurationId can be 'default-free-tier' for apps without configs
    if (!applicationId || !validityDays) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Use default config ID if not provided
    const configId = serverConfigurationId || 'default-free-tier';
    const configName = serverConfigName || 'Free Tier Default';

    // Check if user has reached the maximum number of free tier requests
    const MAX_FREE_TIER_REQUESTS = 5;
    
    // Count existing pending/running free tier services
    const existingServicesCount = await businessDb.service.count({
      where: {
        userId: session.user.id,
        plan: 'free',
        status: {
          in: ['pending', 'running']
        }
      }
    });

    if (existingServicesCount >= MAX_FREE_TIER_REQUESTS) {
      return NextResponse.json(
        { error: `You have reached the maximum limit of ${MAX_FREE_TIER_REQUESTS} free tier services. Please contact support to remove existing services before requesting new ones.` },
        { status: 400 }
      );
    }

    // Create the tier request
    const tierRequest = await businessDb.tierRequest.create({
      data: {
        userId: session.user.id,
        email: session.user.email || '',
        applicationId,
        applicationName,
        status: 'pending',
        notes: JSON.stringify({
          validityDays,
          serverConfigurationId: configId,
          serverConfigName: configName,
          requestedAt: new Date().toISOString()
        })
      }
    });

    // Create a service entry with pending status
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + validityDays);

    // Get or create a "Free Tier" service type
    let freeTierServiceType = await businessDb.serviceType.findFirst({
      where: { name: 'Free Tier' }
    });

    if (!freeTierServiceType) {
      freeTierServiceType = await businessDb.serviceType.create({
        data: {
          name: 'Free Tier',
          description: 'Free tier services',
          icon: 'Server',
          plans: ['free']
        }
      });
    }

    // Fetch the application to get its icon
    const application = await businessDb.application.findUnique({
      where: { id: applicationId }
    });

    // Generate a random 8-digit number ID
    const generateRandomId = () => {
      // Generate 8-digit number (10000000 to 99999999)
      return Math.floor(10000000 + Math.random() * 90000000).toString();
    };

    const randomId = generateRandomId();
    // Convert application name to uppercase and append the 8-digit number
    const serviceName = `${applicationName.toUpperCase()}${randomId}`;

    // Create the service
    try {
      const service = await createServiceForUser(session.user.id, {
        name: serviceName,
        status: 'pending',
        plan: 'free',
        icon: application?.icon || 'Server',
        resource: {
          type: 'free-tier',
          applicationId,
          applicationName,
          serverConfigurationId: configId,
          serverConfigName: `Free Tier - ${configName}`,
          validityDays,
          tierRequestId: tierRequest.id,
          displayName: serviceName
        },
        expiresAt,
        serviceTypeId: freeTierServiceType.id
      });

      // Invalidate cache for this user's services to ensure fresh data
      await invalidateUserServicesCache(session.user.id);

      return NextResponse.json({
        tierRequest,
        service
      }, { status: 201 });
    } catch (serviceError: any) {
      // If service creation fails, delete the tier request to maintain consistency
      await businessDb.tierRequest.delete({
        where: { id: tierRequest.id }
      }).catch(err => console.error('Failed to cleanup tier request:', err));
      
      // Check if it's a user not found error
      if (serviceError.message === 'User not found') {
        console.error('User not found in database:', {
          sessionUserId: session.user.id,
          sessionUserEmail: session.user.email,
          sessionUserName: session.user.name
        });
        return NextResponse.json(
          { error: 'User account not found. Please try logging out and logging back in.' },
          { status: 404 }
        );
      }
      
      throw serviceError;
    }

    // Invalidate cache for this user's services to ensure fresh data
    await invalidateUserServicesCache(session.user.id);

    // Invalidate cache for this user's services to ensure fresh data
    await invalidateUserServicesCache(session.user.id);

    return NextResponse.json({
      tierRequest,
      service
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating free tier request:', error);
    return NextResponse.json(
      { error: 'Failed to create request' },
      { status: 500 }
    );
  }
}
