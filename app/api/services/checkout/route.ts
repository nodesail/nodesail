import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { businessDb } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { userDb } from '@/lib/user-db';

// POST /api/services/checkout - Create a new service for the current user (checkout)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated
    if (!session || !session.user) {
      console.log('Unauthorized checkout attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is verified (either email verified OR manually verified by admin)
    const user = await userDb.user.findUnique({
      where: { id: session.user.id },
      select: { emailVerified: true, verified: true, suspended: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.suspended) {
      return NextResponse.json({ 
        error: 'Your account has been suspended. Please contact support.' 
      }, { status: 403 });
    }

    if (!user.emailVerified && !user.verified) {
      return NextResponse.json({ 
        error: 'Please verify your email address before creating services. Check your inbox for the verification link.' 
      }, { status: 403 });
    }
    
    const body = await request.json();
    console.log('Received checkout request:', body);
    
    // Validate required fields
    if (!body.name) {
      console.log('Missing required field: name');
      return NextResponse.json(
        { error: 'Configuration name is required' }, 
        { status: 400 }
      );
    }
    
    // Handle custom service type
    let serviceTypeId = body.serviceTypeId;
    
    // If serviceTypeId is 'custom', we need to create a default service type or use an existing one
    if (serviceTypeId === 'custom' || !serviceTypeId) {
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
    
    // Use provided expiresAt or calculate based on default (30 days)
    const expiresAt = body.expiresAt 
      ? new Date(body.expiresAt) 
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('Creating service with expiration:', expiresAt);
    
    // Combine resource data
    const resource = {
      ...(body.resource || {}),
      // Store typeDisplay in resource if provided
      typeDisplay: body.typeDisplay || body.type || 'Custom',
      // Always include validity period in resource
      validityPeriod: body.resource?.validityPeriod || '30 days'
    };
    
    // Create the service in the database for the current user
    try {
      console.log('Creating service with userId:', session.user.id);
      console.log('Session user details:', {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name
      });
      
      const newService = await businessDb.service.create({
        data: {
          name: body.name,
          status: body.status || 'pending',
          plan: body.plan || 'basic',
          icon: body.icon || null,
          resource: resource,
          expiresAt,
          userId: session.user.id, // Always use the current user's ID
          serviceTypeId: serviceTypeId
        },
        include: {
          serviceType: true
        }
      });
      
      console.log('Successfully created service:', {
        id: newService.id,
        name: newService.name,
        userId: newService.userId,
        status: newService.status,
        serviceTypeId: newService.serviceTypeId
      });
      
      // Invalidate user services cache
      try {
        const { invalidateUserServicesCache } = await import('@/lib/db-query-optimizer');
        await invalidateUserServicesCache(session.user.id);
      } catch (cacheError) {
        console.error('Failed to invalidate cache:', cacheError);
      }
      
      return NextResponse.json(newService, { status: 201 });
    } catch (dbError) {
      console.error('Database error creating service:', dbError);
      return NextResponse.json({ 
        error: 'Database error: ' + (dbError instanceof Error ? dbError.message : 'Unknown database error') 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error during checkout:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
}
