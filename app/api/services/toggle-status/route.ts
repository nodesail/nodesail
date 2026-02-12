import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// POST /api/services/toggle-status - Toggle service status with no permission restrictions
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated
    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    
    // Parse the request body
    const body = await request.json();
    console.log('Received toggle status request:', body);
    
    // Validate required fields
    if (!body.serviceId || !body.status) {
      return NextResponse.json(
        { error: 'ServiceId and status are required fields' }, 
        { status: 400 }
      );
    }
    
    // Check if the service exists
    const service = await prisma.service.findUnique({
      where: { id: body.serviceId }
    });
    
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    // Update the service status - no permission checks here
    const updatedService = await prisma.service.update({
      where: { id: body.serviceId },
      data: {
        status: body.status
      },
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
    
    console.log('Service status updated:', {
      serviceId: body.serviceId,
      newStatus: body.status,
      updatedBy: session.user.id
    });
    
    return NextResponse.json(updatedService);
  } catch (error) {
    console.error('Error toggling service status:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
} 