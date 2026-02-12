import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';

// GET all backup space options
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
      // Query the database for backup space options
      const backupSpaceOptions = await (prisma as any).backupSpaceOption.findMany({
        where,
        orderBy: { size: 'asc' },
      });
      
      return NextResponse.json(backupSpaceOptions);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Backup Space - Fetch');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Backup Space - GET' });
  }
}

// POST a new backup space option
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
    const { size, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!size || price === undefined) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required fields: size and price are required' }),
        { status: 400 }
      );
    }
    
    try {
      // Create new backup space option in database
      const newBackupSpaceOption = await (prisma as any).backupSpaceOption.create({
        data: {
          size,
          price,
          serverType,
          isActive: isActive ?? true
        }
      });
      
      return NextResponse.json(newBackupSpaceOption, { status: 201 });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Backup Space - Create');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Backup Space - POST' });
  }
}

// PUT to update a backup space option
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
    const { id, size, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID field' }),
        { status: 400 }
      );
    }
    
    try {
      // Update the backup space option in database
      const updatedBackupSpaceOption = await (prisma as any).backupSpaceOption.update({
        where: { id },
        data: {
          size: size !== undefined ? size : undefined,
          price: price !== undefined ? price : undefined,
          serverType: serverType !== undefined ? serverType : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });
      
      return NextResponse.json(updatedBackupSpaceOption);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Backup Space - Update');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Backup Space - PUT' });
  }
}

// DELETE a backup space option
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
      // Delete the backup space option from database
      const deletedBackupSpaceOption = await (prisma as any).backupSpaceOption.delete({
        where: { id }
      });
      
      return NextResponse.json({ success: true, deleted: deletedBackupSpaceOption });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Backup Space - Delete');
    }
  } catch (error) {
    return createErrorResponse(error, { context: 'Backup Space - DELETE' });
  }
} 