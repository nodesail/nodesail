import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const data = await request.json();

    // Validate required fields
    if (!data.applicationType || !data.projectName || !data.description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Use session data for name and email
    const name = data.name || session.user.name || 'Unknown';
    const email = data.email || session.user.email || '';

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Save custom app request to database
    const customAppRequest = await prisma.customAppRequest.create({
      data: {
        userId: session.user.id || null,
        name: name,
        email: email,
        company: data.company || null,
        phone: data.phone || null,
        applicationType: data.applicationType,
        projectName: data.projectName,
        description: data.description,
        budget: data.budget || null,
        timeline: data.timeline || null,
        selectedFeatures: data.selectedFeatures || [],
        additionalNotes: data.additionalNotes || null,
        status: 'pending',
      },
    });

    // Find or create "Custom Application" service type
    let serviceType = await prisma.serviceType.findFirst({
      where: { name: 'Custom Application' }
    });

    if (!serviceType) {
      serviceType = await prisma.serviceType.create({
        data: {
          name: 'Custom Application',
          description: 'Custom web application development service',
          icon: 'AppWindow',
          plans: ['Custom', 'Static', 'Dynamic SaaS'],
        }
      });
    } else if (serviceType.icon !== 'AppWindow') {
      // Update existing service type to use new icon
      serviceType = await prisma.serviceType.update({
        where: { id: serviceType.id },
        data: { icon: 'AppWindow' }
      });
    }

    // Create a service for the user
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1); // Default 1 month expiry

    const service = await prisma.service.create({
      data: {
        name: data.projectName,
        status: 'pending', // pending, active, suspended, expired
        plan: data.applicationType, // static, saas, custom
        icon: 'AppWindow', // Use AppWindow icon for all custom applications
        userId: session.user.id,
        serviceTypeId: serviceType.id,
        expiresAt: expiresAt,
        resource: {
          requestId: customAppRequest.id,
          projectName: data.projectName,
          description: data.description,
          applicationType: data.applicationType,
          budget: data.budget,
          timeline: data.timeline,
          selectedFeatures: data.selectedFeatures || [],
          additionalNotes: data.additionalNotes,
          submittedAt: new Date().toISOString(),
        }
      }
    });

    // TODO: Send email notification to admin
    // await sendAdminNotification(customAppRequest);

    // TODO: Send confirmation email to user
    // await sendUserConfirmation(email, customAppRequest);

    return NextResponse.json({
      success: true,
      message: 'Request submitted successfully',
      requestId: customAppRequest.id,
      serviceId: service.id,
      service: {
        id: service.id,
        name: service.name,
        status: service.status,
        plan: service.plan,
      }
    });

  } catch (error) {
    console.error('Error processing custom app request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve custom app requests (admin only)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is admin (you'll need to implement this check based on your auth setup)
    // if (!session?.user?.isAdmin) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const userId = url.searchParams.get('userId');

    const whereClause: any = {};
    if (status) whereClause.status = status;
    if (userId) whereClause.userId = userId;

    const requests = await prisma.customAppRequest.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ requests });

  } catch (error) {
    console.error('Error fetching custom app requests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
