import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET all additional IPv4 options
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
      // Query the database for additional IPv4 options
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const ipv4Options = await (prisma as any).additionalIPv4Option.findMany({
        where,
        orderBy: { quantity: 'asc' },
      });
      
      return NextResponse.json(ipv4Options);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// POST a new additional IPv4 option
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
    const { quantity, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!quantity || price === undefined) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required fields: quantity and price are required' }),
        { status: 400 }
      );
    }
    
    try {
      // Create new IPv4 option in database
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const newIPv4Option = await (prisma as any).additionalIPv4Option.create({
        data: {
          quantity,
          price,
          serverType,
          isActive: isActive ?? true
        }
      });
      
      return NextResponse.json(newIPv4Option, { status: 201 });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// PUT to update an additional IPv4 option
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
    const { id, quantity, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID field' }),
        { status: 400 }
      );
    }
    
    try {
      // Update the IPv4 option in database
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const updatedIPv4Option = await (prisma as any).additionalIPv4Option.update({
        where: { id },
        data: {
          quantity: quantity !== undefined ? quantity : undefined,
          price: price !== undefined ? price : undefined,
          serverType: serverType !== undefined ? serverType : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });
      
      return NextResponse.json(updatedIPv4Option);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// DELETE an additional IPv4 option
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
      // Delete the IPv4 option from database
      // Use prisma as any to bypass TypeScript errors until client is regenerated
      const deletedIPv4Option = await (prisma as any).additionalIPv4Option.delete({
        where: { id }
      });
      
      return NextResponse.json({ success: true, deleted: deletedIPv4Option });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
} 