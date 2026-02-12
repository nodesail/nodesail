import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';
import { authOptions } from '@/lib/auth';

// GET: Fetch all object storage plans
export async function GET(req: NextRequest) {
  try {
    // Check for public parameter
    const url = new URL(req.url);
    const isPublic = url.searchParams.get('public') === 'true';
    const specificId = url.searchParams.get('id');
    
    // If requesting a specific ID
    if (specificId) {
      // For admin access, check authentication
      const session = await getServerSession(authOptions);
      
      // Check if user is authenticated and is an admin
      if (!session || (session.user.role?.toLowerCase() !== 'admin')) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // Try to fetch from database
      try {
        const objectStoragePlan = await prisma.objectStoragePlan.findUnique({
          where: { id: specificId }
        });
        
        if (objectStoragePlan) {
          console.log(`Found object storage plan with ID ${specificId}`);
          return new NextResponse(JSON.stringify(objectStoragePlan), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        } else {
          console.log(`Object storage plan with ID ${specificId} not found`);
          return new NextResponse(JSON.stringify({ error: 'Object storage plan not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      } catch (dbError) {
        console.error('Database error fetching specific object storage plan:', dbError);
        return new NextResponse(JSON.stringify({ 
          error: 'Database Error'
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Normal fetching of all object storage plans
    if (!isPublic) {
      // For admin access, check authentication
      const session = await getServerSession(authOptions);
      
      // Check if user is authenticated and is an admin
      if (!session || (session.user.role?.toLowerCase() !== 'admin')) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Try to fetch from database
    try {
      const objectStoragePlans = await prisma.objectStoragePlan.findMany({
        where: isPublic ? { isActive: true } : undefined,
        orderBy: {
          storageGB: 'asc' // Sort by size for consistency
        }
      });
      
      if (objectStoragePlans && objectStoragePlans.length > 0) {
        console.log(`Found ${objectStoragePlans.length} object storage plans from database`);
        
        // For public access, simplify the response by removing internal details
        const plans = isPublic ? objectStoragePlans.map((plan) => ({
          id: plan.id,
          name: `${plan.storageGB < 1000 ? plan.storageGB : plan.storageGB / 1000} ${plan.storageGB < 1000 ? 'GB' : 'TB'} Storage`,
          description: plan.description,
          storageGB: plan.storageGB,
          capacityType: plan.capacityType || 'GB',
          price: plan.price,
          includedBandwidthGB: plan.includedBandwidthGB,
          tier: plan.tier,
          isActive: plan.isActive
        })) : objectStoragePlans;
        
        return new NextResponse(JSON.stringify(plans), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        // If no plans found, return empty array
        return new NextResponse(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (dbError) {
      console.error('Database error fetching object storage plans:', dbError);
      
      // Return error details
      return new NextResponse(JSON.stringify({ 
        error: 'Database Error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error fetching object storage plans:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST: Create a new object storage plan (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role?.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    let body;
    try {
      body = await req.json();
      console.log('Received object storage plan creation request:', body);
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
    if (!body.name || !body.price || !body.storageGB) {
      console.error('Missing required fields in request:', { 
        name: body.name, 
        price: body.price, 
        storageGB: body.storageGB
      });
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required fields',
        requiredFields: ['name', 'price', 'storageGB']
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create the object storage plan in the database
    try {
      const objectStoragePlan = await prisma.objectStoragePlan.create({
        data: {
          name: body.name,
          description: body.description || null,
          tier: body.tier || 'standard',
          storageGB: Number(body.storageGB),
          capacityType: body.capacityType || 'GB',
          price: Number(body.price),
          isActive: body.isActive !== undefined ? body.isActive : true,
          includedBandwidthGB: Number(body.includedBandwidthGB || 1000),
          egress: Number(body.egress || 0.01),
          ingress: Number(body.ingress || 0),
          apiBatchOperations: Number(body.apiBatchOperations || 0.005),
          apiReadOperations: Number(body.apiReadOperations || 0.004),
          apiWriteOperations: Number(body.apiWriteOperations || 0.005),
          isCustom: body.isCustom !== undefined ? body.isCustom : false
        }
      });
      
      console.log('Created object storage plan:', objectStoragePlan);
      return new NextResponse(JSON.stringify(objectStoragePlan), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error creating object storage plan:', dbError);
      return new NextResponse(JSON.stringify({ 
        error: 'Error creating object storage plan'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error creating object storage plan:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PUT: Update an existing object storage plan (admin only)
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role?.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    let body;
    try {
      body = await req.json();
      console.log('Received object storage plan update request:', body);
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
    if (!body.id) {
      console.error('Missing ID in update request');
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required field: id'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if the plan exists
    const existingPlan = await prisma.objectStoragePlan.findUnique({
      where: { id: body.id }
    });
    
    if (!existingPlan) {
      console.error(`Object storage plan with ID ${body.id} not found`);
      return new NextResponse(JSON.stringify({ error: 'Object storage plan not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Update the object storage plan in the database
    try {
      const updatedPlan = await prisma.objectStoragePlan.update({
        where: { id: body.id },
        data: {
          name: body.name,
          description: body.description,
          tier: body.tier,
          storageGB: body.storageGB !== undefined ? Number(body.storageGB) : undefined,
          capacityType: body.capacityType,
          price: body.price !== undefined ? Number(body.price) : undefined,
          isActive: body.isActive,
          includedBandwidthGB: body.includedBandwidthGB !== undefined ? Number(body.includedBandwidthGB) : undefined,
          egress: body.egress !== undefined ? Number(body.egress) : undefined,
          ingress: body.ingress !== undefined ? Number(body.ingress) : undefined,
          apiBatchOperations: body.apiBatchOperations !== undefined ? Number(body.apiBatchOperations) : undefined,
          apiReadOperations: body.apiReadOperations !== undefined ? Number(body.apiReadOperations) : undefined,
          apiWriteOperations: body.apiWriteOperations !== undefined ? Number(body.apiWriteOperations) : undefined,
          isCustom: body.isCustom
        }
      });
      
      console.log('Updated object storage plan:', updatedPlan);
      return new NextResponse(JSON.stringify(updatedPlan), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error updating object storage plan:', dbError);
      return new NextResponse(JSON.stringify({ 
        error: 'Error updating object storage plan'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error updating object storage plan:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// DELETE: Delete an object storage plan (admin only)
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role?.toLowerCase() !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get the ID from the query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      console.error('Missing ID in delete request');
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required parameter: id'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if the plan exists
    const existingPlan = await prisma.objectStoragePlan.findUnique({
      where: { id }
    });
    
    if (!existingPlan) {
      console.error(`Object storage plan with ID ${id} not found`);
      return new NextResponse(JSON.stringify({ error: 'Object storage plan not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Delete the object storage plan from the database
    try {
      await prisma.objectStoragePlan.delete({
        where: { id }
      });
      
      console.log(`Deleted object storage plan with ID ${id}`);
      return new NextResponse(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error deleting object storage plan:', dbError);
      return new NextResponse(JSON.stringify({ 
        error: 'Error deleting object storage plan'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error deleting object storage plan:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 