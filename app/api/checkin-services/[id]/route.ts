import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// PUT - Update a check-in service
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, link } = body;
    const { id } = await params;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    const service = await prisma.checkInService.update({
      where: { id },
      data: {
        title,
        description,
        link: link || null,
      },
    });

    return NextResponse.json(service);
  } catch (error) {
    console.error('Error updating check-in service:', error);
    return NextResponse.json(
      { error: 'Failed to update check-in service' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a check-in service
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.checkInService.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting check-in service:', error);
    return NextResponse.json(
      { error: 'Failed to delete check-in service' },
      { status: 500 }
    );
  }
}
