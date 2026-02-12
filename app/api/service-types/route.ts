import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

// GET /api/service-types - Get all service types
export async function GET() {
  try {
    console.log('🔍 Service types API called');
    
    // Test database connection first
    try {
      await prisma.$connect();
      console.log('✅ Database connection successful');
    } catch (dbError) {
      console.error('❌ Database connection failed:', dbError);
      return NextResponse.json({ 
        error: 'Database connection failed'
      }, { status: 500 });
    }

    // Fetch all service types from database
    console.log('📊 Fetching service types from database...');
    const serviceTypes = await prisma.serviceType.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    console.log(`📋 Found ${serviceTypes.length} service types`);
    
    // If no service types found, attempt to seed them
    if (serviceTypes.length === 0) {
      console.log('⚠️  No service types found, attempting to seed...');
      
      const defaultServiceTypes = [
        {
          name: 'Web Hosting',
          description: 'Hosting for websites and web applications',
          icon: 'WebIcon',
          plans: ['Basic', 'Standard', 'Premium'],
        },
        {
          name: 'Container',
          description: 'Deploy containerized applications',
          icon: 'ServerIcon',
          plans: ['Basic', 'Standard', 'Premium'],
        },
        {
          name: 'Database',
          description: 'Managed database services',
          icon: 'DatabaseIcon',
          plans: ['Basic', 'Standard', 'Premium'],
        },
        {
          name: 'Kubernetes',
          description: 'Managed Kubernetes clusters',
          icon: 'ServerIcon',
          plans: ['Basic', 'Standard', 'Premium'],
        },
        {
          name: 'Docker',
          description: 'Docker container hosting',
          icon: 'ServerIcon',
          plans: ['Basic', 'Standard', 'Premium'],
        },
      ];
      
      const createdServiceTypes = [];
      
      for (const serviceType of defaultServiceTypes) {
        try {
          const created = await prisma.serviceType.create({
            data: serviceType
          });
          createdServiceTypes.push(created);
          console.log(`✅ Created service type: ${created.name}`);
        } catch (createError) {
          console.error(`❌ Failed to create service type ${serviceType.name}:`, createError);
        }
      }
      
      if (createdServiceTypes.length > 0) {
        console.log(`🎉 Successfully seeded ${createdServiceTypes.length} service types`);
        return NextResponse.json(createdServiceTypes);
      } else {
        console.error('❌ Failed to seed any service types');
        return NextResponse.json({ 
          error: 'No service types available'
        }, { status: 500 });
      }
    }

    return NextResponse.json(serviceTypes);
  } catch (error) {
    console.error('❌ Error in service types API:', error);
    return NextResponse.json({ 
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// POST /api/service-types - Create a new service type
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    // Check if user is authenticated and an admin
    if (!session || session.user.role !== 'admin') {
      console.log('Unauthorized service type creation attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse the request body
    const body = await request.json();
    console.log('Received service type creation request:', body);
    
    // Validate required fields
    if (!body.name) {
      console.log('Missing required name field');
      return NextResponse.json(
        { error: 'Name is a required field' }, 
        { status: 400 }
      );
    }
    
    // Generate ID from name if not provided
    const serviceTypeId = body.id || body.name.toLowerCase().replace(/\s+/g, '-');
    
    // Generate default description if not provided
    const description = body.description || `${body.name} service`;
    
    // Process plans properly with fallback to empty array
    let plans = [];
    try {
      if (body.plans) {
        if (Array.isArray(body.plans)) {
          plans = body.plans;
        } else if (typeof body.plans === 'string') {
          plans = body.plans.split(',').map((plan: string) => plan.trim()).filter(Boolean);
        } else {
          console.log('Unexpected plans format, using empty array instead');
        }
      }
    } catch (planError) {
      console.error('Error processing plans:', planError);
    }
    
    console.log('Processed plans:', plans);
    
    try {
      // Create the service type in the database
      const newServiceType = await prisma.serviceType.create({
        data: {
          name: body.name,
          description: description,
          icon: body.icon || 'Globe',
          plans: plans
        }
      });
      
      console.log('Successfully created service type:', newServiceType);
      
      return NextResponse.json(newServiceType, { status: 201 });
    } catch (dbError) {
      console.error('Database error creating service type:', dbError);
      return NextResponse.json({ 
        error: 'Failed to create service type' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error creating service type:', error);
    return NextResponse.json({ 
      error: 'Failed to create service type' 
    }, { status: 500 });
  }
} 