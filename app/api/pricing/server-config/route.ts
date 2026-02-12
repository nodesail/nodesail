import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';

// GET all server configurations
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const url = new URL(req.url);
    const isActiveStr = url.searchParams.get('isActive');
    const isPublicAccess = url.searchParams.get('public') === 'true';
    
    // If it's not a public access request, check for authentication
    if (!isPublicAccess && !session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Use Prisma to query server configurations directly
    try {
      const whereClause = isPublicAccess ? { isActive: true } : 
                         (isActiveStr !== null ? { isActive: isActiveStr === 'true' } : {});
      
      const serverConfigs = await prisma.serverConfiguration.findMany({
        where: whereClause,
        include: {
          storageOptions: {
            include: {
              storageOption: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      console.log('Server configurations fetched from database:', serverConfigs.length, 'records');
      console.log('First few records:', serverConfigs.slice(0, 2));
      
      // Transform the data to include storage options in the expected format
      const transformedConfigs = serverConfigs.map(config => ({
        ...config,
        storageOptions: config.storageOptions?.map(so => ({
          id: so.storageOption.id,
          type: so.storageOption.type,
          size: so.storageOption.size,
          price: so.price,
          isDefault: so.isDefault
        })) || []
      }));
      
      return NextResponse.json(transformedConfigs);
    } catch (dbError) {
      console.error('Database error:', dbError);
      
      // Return empty array instead of error for frontend compatibility
      console.log('Returning empty array due to database errors');
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Error fetching server configurations:', error);
    
    // Return empty array instead of error for frontend compatibility
    console.log('Returning empty array due to general error');
    return NextResponse.json([]);
  }
}

// POST a new server configuration
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for authentication
    if (!session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Only allow admin users to create configurations
    if (session.user?.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Forbidden: Only admin users can create server configurations' }),
        { status: 403 }
      );
    }
    
    const body = await req.json();
    console.log('Received POST request body:', JSON.stringify(body, null, 2));
    
    // Validate required fields
    const requiredFields = ['name', 'cpu', 'ram', 'storage', 'bandwidth', 'price'];
    for (const field of requiredFields) {
      if (body[field] === undefined) {
        return new NextResponse(
          JSON.stringify({ error: `Missing required field: ${field}` }),
          { status: 400 }
        );
      }
    }
    
    // Create server configuration in database
    const serverConfig = await prisma.serverConfiguration.create({
      data: {
        name: body.name,
        description: body.description || null,
        cpu: String(body.cpu),
        ram: String(body.ram),
        storage: String(body.storage),
        bandwidth: String(body.bandwidth),
        bandwidthDescription: body.bandwidthDescription || null,
        port: body.port || '1 Gbps',
        price: parseFloat(body.price),
        isActive: body.isActive !== undefined ? body.isActive : true,
        isFree: body.isFree !== undefined ? body.isFree : false,
        alternativeStorage: body.alternativeStorage ? parseInt(body.alternativeStorage) : null,
        defaultStorageSize: body.defaultStorageSize ? parseInt(body.defaultStorageSize) : null,
        dataTransferNote: body.dataTransferNote || null,
        locationId: body.locationId || null,
        locationPrice: body.locationPrice || null
      }
    });
    
    console.log('Created new server configuration:', serverConfig);
    return NextResponse.json(serverConfig);
  } catch (error) {
    console.error('Error creating server configuration:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    
    // Check if it's a Prisma error
    if (error instanceof Error && error.message.includes('Prisma')) {
      console.error('This appears to be a Prisma/Database error');
    }
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Error creating server configuration'
      }),
      { status: 500 }
    );
  }
}

// PUT to update a server configuration
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for authentication
    if (!session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Only allow admin users to update configurations
    if (session.user?.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Forbidden: Only admin users can update server configurations' }),
        { status: 403 }
      );
    }
    
    const body = await req.json();
    console.log('PUT request body:', JSON.stringify(body, null, 2));
    
    // Validate required fields
    if (!body.id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required field: id' }),
        { status: 400 }
      );
    }
    
    // Update server configuration in database
    const serverConfig = await prisma.serverConfiguration.update({
      where: { id: body.id },
      data: {
        name: body.name,
        description: body.description,
        cpu: String(body.cpu),
        ram: String(body.ram),
        storage: String(body.storage),
        bandwidth: String(body.bandwidth),
        bandwidthDescription: body.bandwidthDescription || null,
        port: body.port || null,
        price: parseFloat(body.price),
        isActive: body.isActive !== undefined ? body.isActive : true,
        isFree: body.isFree !== undefined ? body.isFree : false,
        alternativeStorage: body.alternativeStorage ? parseInt(body.alternativeStorage) : null,
        defaultStorageSize: body.defaultStorageSize ? parseInt(body.defaultStorageSize) : null,
        dataTransferNote: body.dataTransferNote || null,
        locationId: body.locationId || null,
        locationPrice: body.locationPrice || null
      }
    });
    
    console.log('Updated server configuration:', serverConfig);
    return NextResponse.json(serverConfig);
  } catch (error) {
    console.error('Error updating server configuration:', error);
    console.error('Error details:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return new NextResponse(
      JSON.stringify({ 
        error: 'Error updating server configuration',
        details: error instanceof Error ? error.message : String(error)
      }),
      { status: 500 }
    );
  }
}

// DELETE a server configuration
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check for authentication
    if (!session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Only allow admin users to delete configurations
    if (session.user?.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Forbidden: Only admin users can delete server configurations' }),
        { status: 403 }
      );
    }
    
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required parameter: id' }),
        { status: 400 }
      );
    }
    
    // Delete server configuration from database
    const serverConfig = await prisma.serverConfiguration.delete({
      where: { id }
    });
    
    console.log('Deleted server configuration:', serverConfig);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting server configuration:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error deleting server configuration' }),
      { status: 500 }
    );
  }
} 