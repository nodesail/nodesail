import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { businessDb } from '@/lib/db';
import { userDb } from '@/lib/user-db';

// DELETE /api/configurations/[id] - Delete a configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: configId } = await params;
    
    // Check if configuration exists and user has permission
    const existingConfig = await businessDb.pricingPlan.findUnique({
      where: { id: configId }
    });

    if (!existingConfig) {
      return NextResponse.json(
        { error: 'Configuration not found' },
        { status: 404 }
      );
    }

    // Check if user owns the configuration or is admin
    const isAdmin = session.user.role === 'admin';
    const isOwner = existingConfig.userId === session.user.id;
    
    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Delete the configuration
    await businessDb.pricingPlan.delete({
      where: { id: configId }
    });

    return NextResponse.json(
      { message: 'Configuration deleted successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting configuration:', error);
    return NextResponse.json(
      { error: 'Failed to delete configuration' },
      { status: 500 }
    );
  }
}

// GET /api/configurations/[id] - Get a specific configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: configId } = await params;
    const isAdmin = session.user.role === 'admin';
    
    // Build where clause based on user role
    const whereClause = isAdmin 
      ? { id: configId }
      : { id: configId, userId: session.user.id };

    const configuration = await businessDb.pricingPlan.findUnique({
      where: whereClause,
      include: {
        serverConfiguration: true,
        dedicatedServer: true,
        operatingSystem: true,
        controlPanel: true,
        billingCycle: true,
        BareMetalServerConfiguration: true,
        storageServer: true,
        objectStoragePlan: true,
        applications: true,
        selectedGpu: true,
        selectedRam: true
      }
    });

    if (!configuration) {
      return NextResponse.json(
        { error: 'Configuration not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ configuration });

  } catch (error) {
    console.error('Error fetching configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    );
  }
}