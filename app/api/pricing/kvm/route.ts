import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';

// GET all KVM options
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const url = new URL(req.url);
    const isPublicAccess = url.searchParams.get('public') === 'true';
    const serverType = url.searchParams.get('serverType');
    
    // If it's not a public access request, check for authentication
    if (!isPublicAccess && !session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Query options
    const where: any = {};
    if (isPublicAccess) {
      where.isActive = true;
    }
    
    if (serverType) {
      where.serverType = serverType;
    }
    
    try {
      // Query the database for KVM options
      const kvmOptions = await (prisma as any).kvmOption.findMany({
        where,
        orderBy: { price: 'asc' },
      });
      
      return NextResponse.json(kvmOptions);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'KVM Options - Fetch');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'KVM Options - GET' });
  }
}

// POST a new KVM option
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for admin privileges
    if (!session || session.user.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Parse request body
    const body = await req.json();
    const { name, description, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!name || price === undefined) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required fields: name and price are required' }),
        { status: 400 }
      );
    }
    
    try {
      // Create new KVM option in database
      const newKvmOption = await (prisma as any).kvmOption.create({
        data: {
          name,
          description,
          price,
          serverType,
          isActive: isActive ?? true
        }
      });
      
      return NextResponse.json(newKvmOption, { status: 201 });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'KVM Options - Create');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'KVM Options - POST' });
  }
}

// PUT to update a KVM option
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for admin privileges
    if (!session || session.user.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Parse request body
    const body = await req.json();
    const { id, name, description, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID field' }),
        { status: 400 }
      );
    }
    
    try {
      // Update the KVM option in database
      const updatedKvmOption = await (prisma as any).kvmOption.update({
        where: { id },
        data: {
          name: name !== undefined ? name : undefined,
          description: description !== undefined ? description : undefined,
          price: price !== undefined ? price : undefined,
          serverType: serverType !== undefined ? serverType : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });
      
      return NextResponse.json(updatedKvmOption);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'KVM Options - Update');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'KVM Options - PUT' });
  }
}

// DELETE a KVM option
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for admin privileges
    if (!session || session.user.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Get the ID from the query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID parameter' }),
        { status: 400 }
      );
    }
    
    try {
      // Delete the KVM option from database
      const deletedKvmOption = await (prisma as any).kvmOption.delete({
        where: { id }
      });
      
      return NextResponse.json({ success: true, deleted: deletedKvmOption });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'KVM Options - Delete');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'KVM Options - DELETE' });
  }
} 