import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { businessDb } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { invalidateUserServicesCache } from '@/lib/db-query-optimizer';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/services/[id] - Get service by ID
export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Await params in Next.js 15
    const { id: serviceId } = await params;
    
    // Fetch service with user details
    const service = await businessDb.service.findUnique({
      where: { id: serviceId },
      include: {
        serviceType: true
      }
    });
    
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    // Check if user is admin or the service owner
    if (session.user.role !== 'admin' && service.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    return NextResponse.json(service);
  } catch (error) {
    console.error('Error fetching service:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/services/[id] - Update service by ID
export async function PUT(
  request: Request,
  { params }: RouteParams
) {
  try {
    console.log('=== PUT /api/services/[id] called ===');
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated
    if (!session || !session.user) {
      console.log('Unauthorized: No session');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Await params in Next.js 15
    const { id: serviceId } = await params;
    console.log('Service ID:', serviceId);
    console.log('User:', session.user.id, session.user.role);
    
    const body = await request.json();
    console.log('Request body:', JSON.stringify(body, null, 2));
    
    // Fetch service to check ownership
    console.log('Fetching service from database...');
    const service = await businessDb.service.findUnique({
      where: { id: serviceId }
    });
    
    if (!service) {
      console.log('Service not found');
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    console.log('Service found:', service.id, service.name);
    
    // Check if user is admin or the service owner
    if (session.user.role !== 'admin' && service.userId !== session.user.id) {
      console.log('Unauthorized: User is not admin or owner');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Prepare update data
    const updateData: any = {};
    
    // Only include fields that are provided
    if (body.name !== undefined) updateData.name = body.name;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.expiresAt !== undefined) updateData.expiresAt = body.expiresAt;
    if (body.icon !== undefined) updateData.icon = body.icon;
    
    // Handle resource field (this contains customFields, typeDisplay, etc.)
    if (body.resource !== undefined) {
      // Merge with existing resource data
      updateData.resource = {
        ...(typeof service.resource === 'object' ? service.resource : {}),
        ...body.resource
      };
    }
    
    console.log('Update data:', JSON.stringify(updateData, null, 2));
    
    // Update the service
    console.log('Updating service in database...');
    const updatedService = await businessDb.service.update({
      where: { id: serviceId },
      data: updateData,
      include: {
        serviceType: true
      }
    });
    
    // Invalidate cache for the user who owns this service
    await invalidateUserServicesCache(service.userId);
    
    console.log('Service updated successfully and cache invalidated');
    return NextResponse.json(updatedService);
  } catch (error) {
    console.error('Error updating service:', error);
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json({ 
      error: 'Failed to update service',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PATCH /api/services/[id]/status - Update service status
export async function PATCH(
  request: Request,
  { params }: RouteParams
) {
  try {
    console.log('=== PATCH /api/services/[id] called (status update) ===');
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated
    if (!session || !session.user) {
      console.log('Unauthorized: No session');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const serviceId = params.id;
    const body = await request.json();
    console.log('Service ID:', serviceId);
    console.log('Request body:', body);
    
    // Validate status field
    if (!body.status) {
      console.log('Error: Status is required');
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }
    
    const validStatuses = ['active', 'inactive', 'pending', 'suspended', 'maintenance'];
    if (!validStatuses.includes(body.status)) {
      console.log('Error: Invalid status value:', body.status);
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
    }
    
    // Fetch service to check ownership
    console.log('Fetching service...');
    const service = await businessDb.service.findUnique({
      where: { id: serviceId }
    });
    
    if (!service) {
      console.log('Service not found');
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    console.log('Service found:', service.id, service.name, 'Current status:', service.status);
    
    // Check if user is admin or the service owner
    if (session.user.role !== 'admin' && service.userId !== session.user.id) {
      console.log('Unauthorized: User is not admin or owner');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Update only the status field
    console.log('Updating status to:', body.status);
    const updatedService = await businessDb.service.update({
      where: { id: serviceId },
      data: { status: body.status },
      include: {
        serviceType: true
      }
    });
    
    // Invalidate cache for the user who owns this service
    await invalidateUserServicesCache(service.userId);
    
    console.log('Status updated successfully and cache invalidated');
    return NextResponse.json(updatedService);
  } catch (error) {
    console.error('Error updating service status:', error);
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ 
      error: 'Failed to update service status',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// DELETE /api/services/[id] - Delete service
export async function DELETE(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Ensure user is authenticated and is an admin
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Await params in Next.js 15
    const { id: serviceId } = await params;
    
    // Check if service exists
    const service = await businessDb.service.findUnique({
      where: { id: serviceId }
    });
    
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    
    // Delete the service
    await businessDb.service.delete({
      where: { id: serviceId }
    });
    
    // Invalidate cache for the user who owned this service
    await invalidateUserServicesCache(service.userId);
    
    console.log(`Service ${serviceId} deleted and cache invalidated for user ${service.userId}`);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
} 