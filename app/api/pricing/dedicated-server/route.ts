import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { updateDedicatedServerStorageOptions, getDedicatedServerStorageOptions } from '@/lib/dedicatedServerStorageHelper';

// Define interfaces for storage config
interface StorageConfig {
  id?: string;
  size: number;
  type: string;
  price: number;
  isActive?: boolean;
}

// Define interfaces for bandwidth config
interface BandwidthConfig {
  id?: string;
  amount: number;
  price: number;
  customPrice?: number;
  isActive?: boolean;
}

// Extended server type with additional properties
interface ExtendedDedicatedServer {
  id: string;
  name: string;
  description: string | null;
  cpu: number;
  cpuModel: string | null;
  ram: number;
  storage: number;
  bandwidth: number;
  port: string | null;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  dataTransferNote?: string;
  locationId?: string;
  locationPrice?: string;
  storageConfigs?: StorageConfig[];
  bandwidthOptions?: BandwidthConfig[];
  [key: string]: any;
}

// GET all dedicated server configurations
export async function GET(req: NextRequest) {
  try {
    console.log('Fetching dedicated server configurations...');
    const session = await getServerSession(authOptions);
    const url = new URL(req.url);
    const isActiveStr = url.searchParams.get('isActive');
    const isPublicAccess = url.searchParams.get('public') === 'true';
    const includeStorage = url.searchParams.get('includeStorage') !== 'false'; // Default to including storage
    const forceRefresh = url.searchParams.get('refresh') === 'true' || url.searchParams.has('_cache'); // Force refresh if refresh=true or _cache param exists
    
    console.log(`Request params: isActive=${isActiveStr}, public=${isPublicAccess}, includeStorage=${includeStorage}, forceRefresh=${forceRefresh}`);
    
    // If it's not a public access request, check for authentication
    if (!isPublicAccess && !session) {
      console.log('Unauthorized request for dedicated server data');
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }

    // Try using Prisma client directly
    try {
      console.log('Trying to use Prisma model directly...');
      
      // Build query conditions
      const where: Prisma.DedicatedServerConfigurationWhereInput = {};
      if (isPublicAccess) {
        where.isActive = true;
      } else if (isActiveStr !== null) {
        where.isActive = isActiveStr === 'true';
      }
      
      // Fetch dedicated server configurations
      const dedicatedServers = await prisma.dedicatedServerConfiguration.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });
      
      console.log(`Found ${dedicatedServers.length} dedicated server configurations from database`);
      
      if (dedicatedServers.length > 0) {
        // Fetch storage configurations for each server
        const serversWithConfigs = await Promise.all(
          dedicatedServers.map(async (server) => {
            try {
              // Process server data
              const resultServer = { ...server } as unknown as ExtendedDedicatedServer;
              resultServer.bandwidthOptions = []; // Initialize with empty array by default
              
              // Parse bandwidth options if they exist
              if ((server as any).bandwidthOptions) {
                try {
                  const parsedOptions = JSON.parse((server as any).bandwidthOptions);
                  if (Array.isArray(parsedOptions)) {
                    resultServer.bandwidthOptions = parsedOptions;
                    console.log(`Server ${server.id} has ${resultServer.bandwidthOptions.length} bandwidth configurations`);
                  }
                } catch (parseError) {
                  console.error(`Error parsing bandwidth options for server ${server.id}:`, parseError);
                }
              }
              
              // Skip storage options if not requested
              if (!includeStorage) {
                console.log(`Skipping storage options for server ${server.id} (includeStorage=false)`);
                return resultServer;
              }
              
              // Fetch storage options
              console.log(`Fetching storage options for server: ${server.id}`);
              const result = await getDedicatedServerStorageOptions(server.id);
              
              // In case of failure, log the error but continue
              if (!result.success) {
                console.error(`Failed to fetch storage options for server ${server.id}:`, result.error);
              }
              
              const storageConfigs = result.success ? result.storageConfigs : [];
              console.log(`Server ${server.id} (${server.name}) has ${storageConfigs.length} storage configurations`);
              
              if (storageConfigs.length === 0) {
                console.warn(`No storage configurations found for server ${server.id} (${server.name}) - check database`);
              }
              
              return {
                ...resultServer,
                storageConfigs
              };
            } catch (error) {
              console.error(`Error fetching configurations for server ${server.id}:`, error);
              return server;
            }
          })
        );
        
        return NextResponse.json(serversWithConfigs);
      }
      
      // Attempt raw query as fallback
      try {
        let query = 'SELECT * FROM "DedicatedServerConfiguration"';
        const params: any[] = [];
        
        if (isPublicAccess) {
          query += ' WHERE "isActive" = true';
        } else if (isActiveStr !== null) {
          query += ' WHERE "isActive" = $1';
          params.push(isActiveStr === 'true');
        }
        
        query += ' ORDER BY "createdAt" DESC';
        
        console.log('Trying raw query as fallback:', query);
        const result = await prisma.$queryRawUnsafe(query, ...params);
        
        if (Array.isArray(result) && result.length > 0) {
          console.log(`Found ${result.length} dedicated server configurations with raw query`);
          
          // Fetch configurations for each server from raw query
          const serversWithConfigs = await Promise.all(
            result.map(async (server: any) => {
              try {
                // Process server data
                const resultServer = { ...server } as unknown as ExtendedDedicatedServer;
                resultServer.bandwidthOptions = []; // Initialize with empty array by default
                
                // Parse bandwidth options if they exist
                if (server.bandwidthOptions && typeof server.bandwidthOptions === 'string') {
                  try {
                    const parsedOptions = JSON.parse(server.bandwidthOptions);
                    if (Array.isArray(parsedOptions)) {
                      resultServer.bandwidthOptions = parsedOptions;
                      console.log(`Server ${server.id} (raw) has ${resultServer.bandwidthOptions.length} bandwidth configurations`);
                    }
                  } catch (parseError) {
                    console.error(`Error parsing bandwidth options for server ${server.id} (raw):`, parseError);
                  }
                }
                
                // Skip storage options if not requested
                if (!includeStorage) {
                  console.log(`Skipping storage options for server ${server.id} (includeStorage=false) - raw query mode`);
                  return resultServer;
                }
                
                // Fetch storage options
                console.log(`Fetching storage options for server: ${server.id} (raw query mode)`);
                const storageResult = await getDedicatedServerStorageOptions(server.id);
                const storageConfigs = storageResult.success ? storageResult.storageConfigs : [];
                
                console.log(`Server ${server.id} (raw query) has ${storageConfigs.length} storage configurations`);
                
                if (storageConfigs.length === 0) {
                  console.warn(`No storage configurations found for server ${server.id} (raw query) - check database`);
                }
                
                return {
                  ...resultServer,
                  storageConfigs
                };
              } catch (error) {
                console.error(`Error fetching configurations for server ${server.id}:`, error);
                return server;
              }
            })
          );
          
          return NextResponse.json(serversWithConfigs);
        }
      } catch (rawQueryError) {
        console.error('Raw query failed:', rawQueryError);
      }
    } catch (error) {
      console.error('Error using Prisma client:', error);
    }
    
    console.log('Falling back to mock data from file');
    // Load mock data from file as fallback
    // const mockData = loadMockData(); // This line is removed as per the edit hint
    
    // Filter mock data by isActive if needed
    if (isPublicAccess || isActiveStr !== null) {
      const isActive = isPublicAccess || isActiveStr === 'true';
      // return NextResponse.json(mockData.filter((server: any) => server.isActive === isActive)); // This line is removed as per the edit hint
    }
    
    return NextResponse.json([]); // Return empty array as fallback
  } catch (error) {
    console.error('Error fetching dedicated server configurations:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error fetching dedicated server configurations: ' + (error instanceof Error ? error.message : String(error)) }),
      { status: 500 }
    );
  }
}

// POST a new dedicated server configuration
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
        JSON.stringify({ error: 'Forbidden: Only admin users can create dedicated server configurations' }),
        { status: 403 }
      );
    }
    
    const body = await req.json();
    
    // Validate required fields
    const requiredFields = ['name', 'cpu', 'cpuModel', 'ram', 'storage', 'bandwidth', 'price'];
    for (const field of requiredFields) {
      if (body[field] === undefined) {
      return new NextResponse(
          JSON.stringify({ error: `Missing required field: ${field}` }),
        { status: 400 }
      );
    }
    }
    
    // Handle storage configurations if provided
    const { storageConfigs, ...serverData } = body;
    
    // Process bandwidth options if provided
    let bandwidthOptionsString = null;
    if (body.bandwidthOptions && Array.isArray(body.bandwidthOptions)) {
      bandwidthOptionsString = JSON.stringify(body.bandwidthOptions);
    }
    
    // Create the dedicated server in the database
    const dedicatedServer = await prisma.dedicatedServerConfiguration.create({
      data: {
        name: body.name,
        description: body.description || null,
        cpu: body.cpu,
        cpuModel: body.cpuModel,
        ram: body.ram,
        storage: body.storage,
        bandwidth: body.bandwidth,
        port: body.port || null,
        price: body.price,
        isActive: body.isActive !== undefined ? body.isActive : true,
        dataTransferNote: body.dataTransferNote || null,
        locationId: body.locationId || null,
        locationPrice: body.locationPrice || null,
        bandwidthOptions: bandwidthOptionsString
      }
    });
    
    // If storage configurations are provided, add them
      if (storageConfigs && Array.isArray(storageConfigs) && storageConfigs.length > 0) {
      const result = await updateDedicatedServerStorageOptions(dedicatedServer.id, storageConfigs);
      if (!result.success) {
        console.error('Failed to add storage configurations:', result.error);
      }
    }
    
    console.log('Created new dedicated server configuration:', dedicatedServer);
    return NextResponse.json(dedicatedServer);
  } catch (error) {
    console.error('Error creating dedicated server configuration:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error creating dedicated server configuration' }),
      { status: 500 }
    );
  }
}

// PUT to update a dedicated server configuration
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
        JSON.stringify({ error: 'Forbidden: Only admin users can update dedicated server configurations' }),
        { status: 403 }
      );
    }
    
    const body = await req.json();
    
    // Validate required fields
    if (!body.id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing required field: id' }),
        { status: 400 }
      );
    }
    
    // Handle storage configurations if provided
    const { storageConfigs, ...serverData } = body;
      
    // Process bandwidth options if provided
    let bandwidthOptionsString = undefined;
    if (body.bandwidthOptions && Array.isArray(body.bandwidthOptions)) {
      bandwidthOptionsString = JSON.stringify(body.bandwidthOptions);
    }
    
    // Update the dedicated server in the database
    const dedicatedServer = await prisma.dedicatedServerConfiguration.update({
      where: { id: body.id },
      data: {
        name: body.name,
        description: body.description,
        cpu: body.cpu,
        cpuModel: body.cpuModel,
        ram: body.ram,
        storage: body.storage,
        bandwidth: body.bandwidth,
        port: body.port,
        price: body.price,
        isActive: body.isActive,
        dataTransferNote: body.dataTransferNote,
        locationId: body.locationId,
        locationPrice: body.locationPrice,
        bandwidthOptions: bandwidthOptionsString
      }
    });
    
    // If storage configurations are provided, update them
    if (storageConfigs && Array.isArray(storageConfigs)) {
      const result = await updateDedicatedServerStorageOptions(dedicatedServer.id, storageConfigs);
      if (!result.success) {
        console.error('Failed to update storage configurations:', result.error);
      }
    }
    
    console.log('Updated dedicated server configuration:', dedicatedServer);
    return NextResponse.json(dedicatedServer);
  } catch (error) {
    console.error('Error updating dedicated server configuration:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error updating dedicated server configuration' }),
      { status: 500 }
    );
  }
}

// DELETE a dedicated server configuration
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
        JSON.stringify({ error: 'Forbidden: Only admin users can delete dedicated server configurations' }),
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
    
    // Delete dedicated server configuration from database
    const dedicatedServer = await prisma.dedicatedServerConfiguration.delete({
      where: { id }
    });

    console.log('Deleted dedicated server configuration:', dedicatedServer);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting dedicated server configuration:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error deleting dedicated server configuration' }),
      { status: 500 }
    );
  }
} 