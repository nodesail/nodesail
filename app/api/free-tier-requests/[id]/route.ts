import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { businessDb } from '@/lib/db';
import { invalidateUserServicesCache } from '@/lib/db-query-optimizer';

// PATCH - Update free tier request status (admin only)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { status, adminNotes } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Update the tier request
    const tierRequest = await businessDb.tierRequest.update({
      where: { id },
      data: {
        status,
        notes: adminNotes || undefined,
        updatedAt: new Date()
      }
    });

    // Find and update the associated service
    const services = await businessDb.service.findMany({
      where: {
        userId: tierRequest.userId,
        resource: {
          path: ['tierRequestId'],
          equals: id
        }
      }
    });

    if (services.length > 0) {
      const service = services[0];
      await businessDb.service.update({
        where: { id: service.id },
        data: {
          status: status === 'approved' ? 'active' : 'inactive'
        }
      });
      
      // Invalidate cache for this user's services to ensure fresh data
      await invalidateUserServicesCache(tierRequest.userId);
    }

    return NextResponse.json(tierRequest);
  } catch (error) {
    console.error('Error updating free tier request:', error);
    return NextResponse.json(
      { error: 'Failed to update request' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a free tier request (admin only)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await businessDb.tierRequest.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting free tier request:', error);
    return NextResponse.json(
      { error: 'Failed to delete request' },
      { status: 500 }
    );
  }
}