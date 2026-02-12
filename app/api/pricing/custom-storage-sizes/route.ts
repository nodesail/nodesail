import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';
import { authOptions } from '@/lib/auth';

// GET: Fetch all custom storage sizes
export async function GET(req: NextRequest) {
  try {
    // Check for public parameter
    const url = new URL(req.url);
    const isPublic = url.searchParams.get('public') === 'true';
    
    // If not public, check for admin access
    if (!isPublic) {
      const session = await getServerSession(authOptions);
      
      // Check if user is authenticated and is an admin
      if (!session || (session.user.role.toLowerCase() !== 'admin')) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Fetch custom storage sizes from database
    try {
      const customStorageSizes = await (prisma as any).customStorageSize.findMany({
        where: isPublic ? { isActive: true } : undefined,
        orderBy: {
          sizeGB: 'asc'
        }
      });
      
      if (customStorageSizes && customStorageSizes.length > 0) {
        console.log(`Found ${customStorageSizes.length} custom storage sizes from database`);
        
        // Format the response with consistent field names for the frontend
        const formattedSizes = customStorageSizes.map((size: any) => ({
          id: size.id,
          sizeGB: size.sizeGB,
          price: size.price,
          isActive: size.isActive
        }));
        
        return new NextResponse(JSON.stringify(formattedSizes), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } else if (isPublic) {
        // If no data found for public request, return empty array to show skeleton loading
        return new NextResponse(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        // Return empty array for admin if no data found
        return new NextResponse(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (dbError) {
      console.error('Database error fetching custom storage sizes:', dbError);
      
      // For public access, return empty array on error to show skeleton loading
      if (isPublic) {
        return new NextResponse(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // For admin access, return error details
      return new NextResponse(JSON.stringify({ 
        error: 'Database Error' 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error fetching custom storage sizes:', error);
    return new NextResponse(JSON.stringify({ 
      error: 'Internal Server Error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST: Create a new custom storage size
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    let body;
    try {
      body = await req.json();
      console.log('Received custom storage size creation request:', body);
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      return new NextResponse(JSON.stringify({ 
        error: 'Invalid request body'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Validate required fields
    if (!body.sizeGB || !body.price) {
      console.error('Missing required fields in request:', { 
        sizeGB: body.sizeGB, 
        price: body.price
      });
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required fields',
        details: 'Size (GB) and price are required fields.'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if the size already exists
    const existingSize = await (prisma as any).customStorageSize.findFirst({
      where: { sizeGB: Number(body.sizeGB) }
    });
    
    if (existingSize) {
      return new NextResponse(JSON.stringify({ 
        error: 'Duplicate size',
        details: `A custom storage size of ${body.sizeGB}GB already exists.`
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create the custom storage size data
    const newSizeData = {
      sizeGB: Number(body.sizeGB),
      price: Number(body.price),
      isActive: body.isActive === undefined ? true : body.isActive
    };
    
    // Create new custom storage size
    try {
      const createdSize = await (prisma as any).customStorageSize.create({
        data: newSizeData
      });
      
      console.log('Successfully created custom storage size:', createdSize);
      
      return new NextResponse(JSON.stringify(createdSize), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error creating custom storage size:', dbError);
      
      // Return more specific error message
      return new NextResponse(JSON.stringify({ 
        error: 'Database Error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error creating custom storage size:', error);
    return new NextResponse(JSON.stringify({ 
      error: 'Internal Server Error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PUT: Update an existing custom storage size
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    const body = await req.json();
    
    // Validate that ID is provided
    if (!body.id) {
      return new NextResponse(JSON.stringify({ error: 'Size ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if size exists
    const existingSize = await (prisma as any).customStorageSize.findUnique({
      where: { id: body.id }
    });
    
    if (!existingSize) {
      return new NextResponse(JSON.stringify({ error: 'Custom storage size not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Prepare update data
    const updateData: any = {};
    
    if (body.sizeGB !== undefined) {
      // Check if the new size already exists (except for the current record)
      if (body.sizeGB !== existingSize.sizeGB) {
        const duplicateSize = await (prisma as any).customStorageSize.findFirst({
          where: {
            sizeGB: Number(body.sizeGB),
            NOT: { id: body.id }
          }
        });
        
        if (duplicateSize) {
          return new NextResponse(JSON.stringify({ 
            error: 'Duplicate size',
            details: `A custom storage size of ${body.sizeGB}GB already exists.`
          }), {
            status: 409,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }
      
      updateData.sizeGB = Number(body.sizeGB);
    }
    
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    
    // Update the custom storage size
    const updatedSize = await (prisma as any).customStorageSize.update({
      where: { id: body.id },
      data: updateData
    });
    
    return new NextResponse(JSON.stringify(updatedSize), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating custom storage size:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// DELETE: Delete a custom storage size
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get the size ID from the query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(JSON.stringify({ error: 'Size ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if size exists
    const existingSize = await (prisma as any).customStorageSize.findUnique({
      where: { id }
    });
    
    if (!existingSize) {
      return new NextResponse(JSON.stringify({ error: 'Custom storage size not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Delete the custom storage size
    await (prisma as any).customStorageSize.delete({
      where: { id }
    });
    
    return new NextResponse(JSON.stringify({ message: 'Custom storage size deleted successfully' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting custom storage size:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 