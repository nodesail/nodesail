import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET handler - get all port options or filtered by server type
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const isPublic = request.nextUrl.searchParams.get('public') === 'true';
    
    // Check if user is authenticated for non-public routes
    if (!isPublic && (!session || session.user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get serverType filter if provided
    const serverType = request.nextUrl.searchParams.get('serverType');
    const id = request.nextUrl.searchParams.get('id');

    // Build filter conditions
    const filter: any = {};
    
    // Only show active options for public access
    if (isPublic) {
      filter.isActive = true;
    }

    // Filter by ID if provided
    if (id) {
      filter.id = id;
    }
    
    // Filter by server type if provided
    if (serverType) {
      filter.serverType = serverType;
    }
    
    // Query database for port options
    const portOptions = await prisma.additionalPortOption.findMany({
      where: filter,
      orderBy: { price: 'asc' }
    });
    
    return NextResponse.json(portOptions);
  } catch (error) {
    console.error('Error fetching port options:', error);
    return NextResponse.json({ error: 'Failed to fetch port options' }, { status: 500 });
  }
}

// POST handler - create a new port option
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can create port options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = await request.json();
    const { speed, price, serverType, isActive = true } = data;
    
    // Validate required fields
    if (!speed || price === undefined || !serverType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Create the new port option
    const newPortOption = await prisma.additionalPortOption.create({
      data: {
        speed,
        price,
        serverType,
        isActive
      }
    });
    
    return NextResponse.json(newPortOption, { status: 201 });
  } catch (error) {
    console.error('Error creating port option:', error);
    return NextResponse.json({ error: 'Failed to create port option' }, { status: 500 });
  }
}

// PUT handler - update a port option
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can update port options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, speed, price, serverType, isActive } = data;
    
    // Validate required fields
    if (!id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Prepare update data (only include fields that are provided)
    const updateData: any = {};
    if (speed !== undefined) updateData.speed = speed;
    if (price !== undefined) updateData.price = price;
    if (serverType !== undefined) updateData.serverType = serverType;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Update the port option
    const updatedPortOption = await prisma.additionalPortOption.update({
      where: { id },
      data: updateData
    });
    
    return NextResponse.json(updatedPortOption);
  } catch (error) {
    console.error('Error updating port option:', error);
    return NextResponse.json({ error: 'Failed to update port option' }, { status: 500 });
  }
}

// DELETE handler - delete a port option
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can delete port options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const id = request.nextUrl.searchParams.get('id');
    
    // Validate required fields
    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }
    
    // Delete the port option
    await prisma.additionalPortOption.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting port option:', error);
    return NextResponse.json({ error: 'Failed to delete port option' }, { status: 500 });
  }
} 