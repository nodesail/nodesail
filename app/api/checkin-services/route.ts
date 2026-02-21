import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Fetch all check-in services
export async function GET() {
  try {
    // Check if CheckInService model exists
    if (!prisma.checkInService) {
      console.error('CheckInService model not found in Prisma client');
      return NextResponse.json(
        { error: 'CheckInService model not available' },
        { status: 500 }
      );
    }

    const services = await prisma.checkInService.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error('Error fetching check-in services:', error);
    return NextResponse.json(
      { error: 'Failed to fetch check-in services', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST - Create a new check-in service
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, link } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // Get the highest order number and add 1
    const lastService = await prisma.checkInService.findFirst({
      orderBy: { order: 'desc' },
    });

    const newOrder = lastService ? lastService.order + 1 : 1;

    const service = await prisma.checkInService.create({
      data: {
        title,
        description,
        link: link || null,
        order: newOrder,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error('Error creating check-in service:', error);
    return NextResponse.json(
      { error: 'Failed to create check-in service' },
      { status: 500 }
    );
  }
}
