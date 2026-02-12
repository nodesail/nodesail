import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

interface RouteParams {
  params: {
    id: string;
  };
}

// PATCH /api/services/[id]/status - Update service status
export async function PATCH(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const serviceId = params.id;
    const body = await request.json();
    
    // Validate status field
    if (!body.status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }
    
    const validStatuses = ['active', 'inactive', 'pending', 'suspended', 'maintenance'];
    if (!validStatuses.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
    }
    
    // Fetch service to check ownership
    const service = await prisma.service.findUnique({
      where: { id: serviceId }
    });
    
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    // Check if user is admin or the service owner
    if (session.user.role !== 'admin' && service.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Update only the status field
    const updatedService = await prisma.service.update({
      where: { id: serviceId },
      data: { status: body.status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        serviceType: true
      }
    });
    
    return NextResponse.json(updatedService);
  } catch (error) {
    console.error('Error updating service status:', error);
    return NextResponse.json({ error: 'Failed to update service status' }, { status: 500 });
  }
} 