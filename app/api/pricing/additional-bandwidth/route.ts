import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET all additional bandwidth options
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const url = new URL(req.url);
    const isPublicAccess = url.searchParams.get('public') === 'true';
    const serverType = url.searchParams.get('serverType');
    
    // If it's not a public access request, check for authentication and admin role
    if (!isPublicAccess && (!session || session.user.role !== 'admin')) {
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
      // Query the database for additional bandwidth options
      const bandwidthOptions = await prisma.additionalBandwidthOption.findMany({
        where,
        orderBy: { amount: 'asc' },
      });
      
      return NextResponse.json(bandwidthOptions);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// POST a new additional bandwidth option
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
    const { amount, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!amount || price === undefined) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required fields: amount and price are required' }),
        { status: 400 }
      );
    }
    
    try {
      // Create new bandwidth option in database
      const newBandwidthOption = await prisma.additionalBandwidthOption.create({
        data: {
          amount,
          price,
          serverType,
          isActive: isActive ?? true
        }
      });
      
      return NextResponse.json(newBandwidthOption, { status: 201 });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// PUT to update an additional bandwidth option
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
    const { id, amount, price, isActive, serverType } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID field' }),
        { status: 400 }
      );
    }
    
    try {
      // Update the bandwidth option in database
      const updatedBandwidthOption = await prisma.additionalBandwidthOption.update({
        where: { id },
        data: {
          amount: amount !== undefined ? amount : undefined,
          price: price !== undefined ? price : undefined,
          serverType: serverType !== undefined ? serverType : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });
      
      return NextResponse.json(updatedBandwidthOption);
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
}

// DELETE an additional bandwidth option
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
      // Delete the bandwidth option from database
      const deletedBandwidthOption = await prisma.additionalBandwidthOption.delete({
        where: { id }
      });
      
      return NextResponse.json({ success: true, deleted: deletedBandwidthOption });
    } catch (dbError) {
      return handleDatabaseError(dbError, 'Database Operation');
    }
  } catch (error) {
      return createErrorResponse(error, { context: 'API Operation' });
  }
} 