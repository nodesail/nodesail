import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';
import { authOptions } from '@/lib/auth';

// Function to load data from database
async function loadStorageServersFromDatabase() {
  try {
    const storageServers = await prisma.storageServerConfiguration.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });
    
    console.log('Loaded storage servers data from database:', storageServers.length, 'servers');
    
    // Process the data to ensure it follows the expected schema
    const normalizedData = storageServers.map((server: any) => {
      return {
        ...server,
        // Ensure consistent field names
        storage: server.storage || 500,
        cpu: server.cpu || 4,
        ram: server.ram || 16,
        port: server.port || '1 Gbps',
        storageType: (server.storageType || 'ssd').toLowerCase().replace(' raid', ''),
        capacityType: server.capacityType || 'GB',
        dataTransferNote: server.dataTransferNote || 'Unlimited Available'
      };
    });
    
    return normalizedData;
  } catch (error) {
    console.error('Error loading storage servers from database:', error);
    return [];
  }
}

// GET: Fetch all storage server configurations
export async function GET(req: NextRequest) {
  try {
    // Check for public parameter or specific ID
    const url = new URL(req.url);
    const isPublic = url.searchParams.get('public') === 'true';
    const specificId = url.searchParams.get('id');
    
    // If requesting a specific ID
    if (specificId) {
      // For admin access, check authentication
      const session = await getServerSession(authOptions);
      
      // Check if user is authenticated and is an admin
      if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'admin')) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // Try to fetch from database
      try {
        const storageServer = await (prisma as any).storageServerConfiguration.findUnique({
          where: { id: specificId }
        });
        
        if (storageServer) {
          console.log(`Found storage server with ID ${specificId}`);
          return new NextResponse(JSON.stringify(storageServer), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        } else {
          console.log(`Storage server with ID ${specificId} not found`);
          return new NextResponse(JSON.stringify({ error: 'Storage server configuration not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      } catch (dbError) {
        console.error('Database error fetching specific storage server:', dbError);
        return new NextResponse(JSON.stringify({ 
          error: 'Database Error'
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Normal fetching of all storage servers
    if (!isPublic) {
      // For admin access, check authentication
      const session = await getServerSession(authOptions);
      
      // Check if user is authenticated and is an admin
      if (!session || (session.user.role !== 'admin' && session.user.role !== 'ADMIN')) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // Fetch server locations to enhance the response
    let serverLocations: any[] = [];
    try {
      serverLocations = await prisma.serverLocation.findMany({
        where: { isActive: true },
        select: { id: true, name: true, description: true }
      });
    } catch (locError) {
      console.error('Error fetching server locations:', locError);
    }
    
    // Try to fetch from database first
    try {
      const storageServers = await (prisma as any).storageServerConfiguration.findMany({
        where: isPublic ? { isActive: true } : undefined,
        orderBy: {
          price: 'asc'
        }
      });
      
      if (storageServers && storageServers.length > 0) {
        console.log(`Found ${storageServers.length} storage server configurations from database`);
        
        // Enhance the response with location information
        const enhancedServers = storageServers.map((server: any) => {
          const enhancedServer = { ...server };
          
          if (typeof server.locationId === 'string' && server.locationId) {
            try {
              const locationIds = JSON.parse(server.locationId);
              const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice as string) : [];
              
              // Match location IDs with names from serverLocations
              enhancedServer.selectedLocations = locationIds.map((id: string, index: number) => {
                const location = serverLocations.find(loc => loc.id === id);
                return {
                  id,
                  name: location ? location.name : 'Unknown Location',
                  description: location?.description || '',
                  price: locationPrices[index] || 0
                };
              });
            } catch (e) {
              console.error('Error parsing location data:', e);
              enhancedServer.selectedLocations = [];
            }
          } else {
            enhancedServer.selectedLocations = [];
          }
          
          return enhancedServer;
        });
        
        return new NextResponse(JSON.stringify(enhancedServers), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (dbError) {
      console.error('Database error fetching storage servers:', dbError);
      // Continue to file fallback
    }
    
    // Fallback to database function if direct query fails
    console.log('Falling back to database function');
    const storageServers = await loadStorageServersFromDatabase();
    
    // Filter for public access if needed
    const filtered = isPublic 
      ? storageServers.filter((server: any) => server.isActive)
      : storageServers;
    
    return new NextResponse(JSON.stringify(filtered), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching storage server configurations:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST: Create a new storage server configuration
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    let body;
    try {
      body = await req.json();
      console.log('Received storage server creation request:', body);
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
    if (!body.name || !body.storageType || !body.storage || !body.price) {
      console.error('Missing required fields in request:', { 
        name: body.name, 
        storageType: body.storageType, 
        storage: body.storage, 
        price: body.price 
      });
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required fields',
        details: 'Name, storage type, storage, and price are required fields.'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Body parsing for POST method
    const { 
      name, 
      storageType,
      cpu,
      ram,
      storage,
      capacityType,
      bandwidth,
      port,
      price,
      dataTransferNote,
      locationId,
      locationPrice,
      isActive = true
    } = body;
    
    // Prepare location data
    const formattedLocationId = Array.isArray(locationId) ? JSON.stringify(locationId) : locationId;
    const formattedLocationPrice = Array.isArray(locationPrice) ? JSON.stringify(locationPrice) : locationPrice;
    
    // Create a new storage server with the provided data
    const newStorageServer = {
      name,
      storageType,
      cpu: cpu ? parseInt(cpu) : 4,
      ram: ram ? parseInt(ram) : 16,
      storage: storage ? parseInt(storage) : 500,
      capacityType: capacityType || 'GB',
      bandwidth: bandwidth ? String(bandwidth) : '20',  // bandwidth is stored as String in schema
      port: port || '1 Gbps',
      price: price ? parseFloat(price) : 99.99,
      dataTransferNote: dataTransferNote || 'Unlimited Available',
      locationId: formattedLocationId,
      locationPrice: formattedLocationPrice,
      isActive: isActive === true || isActive === 'true',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Prepared storage server data for database:', newStorageServer);
    
    // Create new storage server configuration
    try {
      const createdServer = await (prisma as any).storageServerConfiguration.create({
        data: newStorageServer
      });
      
      console.log('Successfully created storage server:', createdServer);
      
      // Process location information for the response
      if (createdServer.locationId) {
        try {
          const locationIds = JSON.parse(createdServer.locationId);
          const locationPrices = createdServer.locationPrice ? JSON.parse(createdServer.locationPrice) : [];
          
          // Fetch location names from database
          const locationData = await prisma.serverLocation.findMany({
            where: {
              id: {
                in: locationIds
              }
            },
            select: {
              id: true,
              name: true,
              description: true
            }
          });
          
          (createdServer as any).selectedLocations = locationIds.map((id: string, index: number) => {
            const location = locationData.find((loc: any) => loc.id === id);
            return {
              id,
              name: location ? location.name : 'Unknown Location',
              description: location ? location.description : '',
              price: locationPrices[index] || 0
            };
          });
        } catch (e) {
          console.error('Error parsing location data for response:', e);
        }
      }
      
      return new NextResponse(JSON.stringify(createdServer), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error creating storage server:', dbError);
      
      // Return more specific error message
      return new NextResponse(JSON.stringify({ 
        error: 'Database Error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error creating storage server configuration:', error);
    return new NextResponse(JSON.stringify({ 
      error: 'Internal Server Error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PUT: Update an existing storage server configuration
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Parse the request body
    let body;
    try {
      body = await req.json();
      console.log('Received storage server update request:', body);
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      return new NextResponse(JSON.stringify({ 
        error: 'Invalid request body'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Validate ID field is provided
    if (!body.id) {
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required field',
        details: 'Server ID is required for updates.'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if the server exists
    try {
      const existingServer = await (prisma as any).storageServerConfiguration.findUnique({
        where: { id: body.id }
      });
      
      if (!existingServer) {
        return new NextResponse(JSON.stringify({ 
          error: 'Not Found',
          details: 'Storage server configuration not found.'
        }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      // Prepare update data
      const updateData: any = {};
      
      if (body.name !== undefined) updateData.name = body.name;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.storageType !== undefined) updateData.storageType = body.storageType;
      if (body.cpu !== undefined) updateData.cpu = parseInt(body.cpu);
      if (body.ram !== undefined) updateData.ram = parseInt(body.ram);
      if (body.storage !== undefined) updateData.storage = parseInt(body.storage);
      if (body.capacityType !== undefined) updateData.capacityType = body.capacityType;
      if (body.bandwidth !== undefined) updateData.bandwidth = String(body.bandwidth);  // bandwidth is stored as String in schema
      if (body.port !== undefined) updateData.port = body.port;
      if (body.price !== undefined) updateData.price = parseFloat(body.price);
      if (body.dataTransferNote !== undefined) updateData.dataTransferNote = body.dataTransferNote;
      if (body.isActive !== undefined) updateData.isActive = body.isActive === true || body.isActive === 'true';
      
      // Handle location data
      if (body.locationId !== undefined) {
        updateData.locationId = Array.isArray(body.locationId) ? JSON.stringify(body.locationId) : body.locationId;
      }
      
      if (body.locationPrice !== undefined) {
        updateData.locationPrice = Array.isArray(body.locationPrice) ? JSON.stringify(body.locationPrice) : body.locationPrice;
      }
      
      // Always update the modifiedAt timestamp
      updateData.updatedAt = new Date();
      
      // Update the storage server
      const updatedServer = await (prisma as any).storageServerConfiguration.update({
        where: { id: body.id },
        data: updateData
      });
      
      console.log('Successfully updated storage server:', updatedServer);
      
      // Process location information for the response
      if (updatedServer.locationId) {
        try {
          const locationIds = JSON.parse(updatedServer.locationId);
          const locationPrices = updatedServer.locationPrice ? JSON.parse(updatedServer.locationPrice) : [];
          
          // Fetch location names from database
          const locationData = await prisma.serverLocation.findMany({
            where: {
              id: {
                in: locationIds
              }
            },
            select: {
              id: true,
              name: true,
              description: true
            }
          });
          
          (updatedServer as any).selectedLocations = locationIds.map((id: string, index: number) => {
            const location = locationData.find((loc: any) => loc.id === id);
            return {
              id,
              name: location ? location.name : 'Unknown Location',
              description: location ? location.description : '',
              price: locationPrices[index] || 0
            };
          });
        } catch (e) {
          console.error('Error parsing location data for response:', e);
        }
      }
      
      return new NextResponse(JSON.stringify(updatedServer), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (dbError) {
      console.error('Database error updating storage server:', dbError);
      
      return new NextResponse(JSON.stringify({ 
        error: 'Database Error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Error updating storage server configuration:', error);
    return new NextResponse(JSON.stringify({ 
      error: 'Internal Server Error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// DELETE: Delete a storage server configuration
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'admin')) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get the ID from query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(JSON.stringify({ 
        error: 'Missing required parameter',
        details: 'Server ID is required for deletion.'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if the server exists
    const existingServer = await (prisma as any).storageServerConfiguration.findUnique({
      where: { id }
    });
    
    if (!existingServer) {
      return new NextResponse(JSON.stringify({ 
        error: 'Not Found',
        details: 'Storage server configuration not found.'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Delete the server
    await (prisma as any).storageServerConfiguration.delete({
      where: { id }
    });
    
    return new NextResponse(JSON.stringify({ 
      message: 'Storage server configuration deleted successfully.'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting storage server configuration:', error);
    return new NextResponse(JSON.stringify({ 
      error: 'Internal Server Error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 