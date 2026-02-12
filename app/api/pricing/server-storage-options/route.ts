import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';

// Helper function to read server configurations from database
const readServerConfigsFromDatabase = async () => {
  try {
    const servers = await prisma.serverConfiguration.findMany({
      where: { isActive: true },
      include: {
        storageOptions: {
          include: {
            storageOption: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });
    
    console.log("Loaded server configurations from database:", servers.length, "servers");
    
    // Transform the data to match the expected format
    const transformedServers = servers.map(server => ({
      id: server.id,
      name: server.name,
      description: server.description,
      cpu: server.cpu,
      ram: server.ram,
      storage: server.storage,
      bandwidth: server.bandwidth,
      price: server.price,
      isActive: server.isActive,
      storageOptions: server.storageOptions.map(so => ({
        id: so.storageOption.id,
        type: so.storageOption.type,
        size: so.storageOption.size,
        price: so.price,
        isDefault: so.isDefault
      }))
    }));
    
    return transformedServers;
  } catch (error) {
    console.error('Error reading server configurations from database:', error);
    return [];
  }
};

// Helper function to write server storage options to database
const writeServerStorageOptionsToDatabase = async (serverId: string, storageOptions: any[]) => {
  try {
    // First, delete existing storage options for this server
    await prisma.serverConfigStorageOption.deleteMany({
      where: { serverId }
    });
    
    // Then, create new storage options
    for (const option of storageOptions) {
      // First, ensure the storage option exists in AdditionalStorageOption table
      let storageOption = await prisma.additionalStorageOption.findFirst({
        where: {
          size: option.size,
          type: option.type
        }
      });
      
      if (!storageOption) {
        // Create the storage option if it doesn't exist
        storageOption = await prisma.additionalStorageOption.create({
          data: {
            size: option.size,
            type: option.type,
            price: option.price,
            isActive: true,
            serverType: 'virtual'
          }
        });
      }
      
      // Create the server-storage option relationship
      await prisma.serverConfigStorageOption.create({
        data: {
          serverId,
          storageOptionId: storageOption.id,
          price: option.price,
          isDefault: option.isDefault || false
        }
      });
    }
    
    console.log("Successfully updated storage options for server:", serverId);
    return true;
  } catch (error) {
    console.error('Error writing server storage options to database:', error);
    return false;
  }
};

export async function PUT(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Check if user is admin
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Parse request body
    const data = await request.json();
    const { serverId, storageOptions } = data;
    
    console.log("API: Received request with serverId:", serverId);
    console.log("API: Storage options:", storageOptions);

    if (!serverId) {
      return NextResponse.json({ error: 'Server ID is required' }, { status: 400 });
    }

    if (!Array.isArray(storageOptions)) {
      return NextResponse.json({ error: 'Storage options must be an array' }, { status: 400 });
    }

    // Validate storage options
    for (const option of storageOptions) {
      if (!option.type || !option.size || option.price === undefined) {
        return NextResponse.json({ 
          error: 'Each storage option must have type, size, and price' 
        }, { status: 400 });
      }
    }

    // Format for database storage
    const storageOptionsJson = JSON.stringify(storageOptions);
    let updatedServer = null;

    // Update storage options in database
    const success = await writeServerStorageOptionsToDatabase(serverId, storageOptions);
    
    if (success) {
      // Fetch the updated server configuration
      const servers = await readServerConfigsFromDatabase();
      const updatedServer = servers.find(s => s.id === serverId);
      
      if (updatedServer) {
        console.log("Successfully updated storage options for server:", updatedServer.name);
        return NextResponse.json(updatedServer);
      } else {
        return NextResponse.json({ error: 'Server not found after update' }, { status: 404 });
      }
    } else {
      return NextResponse.json({ 
        error: 'Failed to update storage options in database' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error updating server storage options:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
}

// GET endpoint to retrieve storage options for a server
export async function GET(request: Request) {
  try {
    // Get serverId from query params
    const url = new URL(request.url);
    const serverId = url.searchParams.get('serverId');
    
    if (!serverId) {
      return NextResponse.json({ error: 'Server ID is required' }, { status: 400 });
    }
    
    console.log("API: Fetching storage options for server:", serverId);
    
    // Get server configurations from database
    const servers = await readServerConfigsFromDatabase();
    
    // Find the server by ID
    const server = servers.find(s => s.id === serverId);
    
    if (!server) {
      return NextResponse.json({ 
        error: 'Server not found',
        availableIds: servers.map(s => s.id),
        receivedId: serverId
      }, { status: 404 });
    }
    
    // Return storage options
    return NextResponse.json({
      serverId,
      storageOptions: server.storageOptions || []
    });
  } catch (error) {
    console.error('Error retrieving server storage options:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
} 