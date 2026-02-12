import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';

// GET all additional storage options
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
      // Query the database for additional storage options
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const storageOptions = await (prisma as any).additionalStorageOption.findMany({
        where,
        orderBy: [
          { type: 'asc' },
          { size: 'asc' }
        ],
      });
      
      return NextResponse.json(storageOptions);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Additional Storage - Fetch');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Additional Storage - GET' });
  }
}

// POST a new additional storage option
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
    const { size, type, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!size || !type || price === undefined) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required fields: size, type, and price are required' }),
        { status: 400 }
      );
    }
    
    try {
      // Create new storage option in database
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const newStorageOption = await (prisma as any).additionalStorageOption.create({
        data: {
          size,
          type,
          price,
          serverType,
          isActive: isActive ?? true
        }
      });
      
      return NextResponse.json(newStorageOption, { status: 201 });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Additional Storage - Create');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Additional Storage - POST' });
  }
}

// PUT to update an additional storage option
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
    const { id, size, type, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID field' }),
        { status: 400 }
      );
    }
    
    try {
      // Update the storage option in database
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const updatedStorageOption = await (prisma as any).additionalStorageOption.update({
        where: { id },
        data: {
          size: size !== undefined ? size : undefined,
          type: type !== undefined ? type : undefined,
          price: price !== undefined ? price : undefined,
          serverType: serverType !== undefined ? serverType : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });
      
      return NextResponse.json(updatedStorageOption);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Additional Storage - Update');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Additional Storage - PUT' });
  }
}

// DELETE an additional storage option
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
      // Delete the storage option from database
      const deletedStorageOption = await prisma.additionalStorageOption.delete({
        where: { id }
      });
      
      return NextResponse.json({ success: true, deleted: deletedStorageOption });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Additional Storage - Delete');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Additional Storage - DELETE' });
  }
} 