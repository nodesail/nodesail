import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET handler - get all IPv6 options or filtered by server type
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
    
    // Query database for IPv6 options
    const ipv6Options = await prisma.additionalIPv6Option.findMany({
      where: filter,
      orderBy: { quantity: 'asc' }
    });
    
    return NextResponse.json(ipv6Options);
  } catch (error) {
    console.error('Error fetching IPv6 options:', error);
    return NextResponse.json({ error: 'Failed to fetch IPv6 options' }, { status: 500 });
  }
}

// POST handler - create a new IPv6 option
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can create IPv6 options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = await request.json();
    const { quantity, price, serverType, isActive = true } = data;
    
    // Validate required fields
    if (!quantity || price === undefined || !serverType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Create the new IPv6 option
    const newIPv6Option = await prisma.additionalIPv6Option.create({
      data: {
        quantity,
        price,
        serverType,
        isActive
      }
    });
    
    return NextResponse.json(newIPv6Option, { status: 201 });
  } catch (error) {
    console.error('Error creating IPv6 option:', error);
    return NextResponse.json({ error: 'Failed to create IPv6 option' }, { status: 500 });
  }
}

// PUT handler - update an IPv6 option
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can update IPv6 options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, quantity, price, serverType, isActive } = data;
    
    // Validate required fields
    if (!id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Prepare update data (only include fields that are provided)
    const updateData: any = {};
    if (quantity !== undefined) updateData.quantity = quantity;
    if (price !== undefined) updateData.price = price;
    if (serverType !== undefined) updateData.serverType = serverType;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Update the IPv6 option
    const updatedIPv6Option = await prisma.additionalIPv6Option.update({
      where: { id },
      data: updateData
    });
    
    return NextResponse.json(updatedIPv6Option);
  } catch (error) {
    console.error('Error updating IPv6 option:', error);
    return NextResponse.json({ error: 'Failed to update IPv6 option' }, { status: 500 });
  }
}

// DELETE handler - delete an IPv6 option
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins can delete IPv6 options
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const id = request.nextUrl.searchParams.get('id');
    
    // Validate required fields
    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }
    
    // Delete the IPv6 option
    await prisma.additionalIPv6Option.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting IPv6 option:', error);
    return NextResponse.json({ error: 'Failed to delete IPv6 option' }, { status: 500 });
  }
} 