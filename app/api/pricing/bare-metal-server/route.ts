import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, handleDatabaseError } from '@/lib/api-error-handler';
import { authOptions } from '@/lib/auth';

// Define model types
type BareMetalServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpuModel?: string;
  cpu: number;
  ram: number;
  ramType?: string;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  port?: string;
  price: number;
  gpu?: string;
  locationId?: string | string[];
  locationPrice?: number[] | string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  selectedLocations?: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
  }>;
};

// GET: Fetch all bare metal server configs
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const url = new URL(req.url);
    const isPublicAccess = url.searchParams.get('public') === 'true';
    
    // If it's not a public access request, check for authentication
    if (!isPublicAccess && !session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    // Build query conditions
    const where: any = {};
    if (isPublicAccess) {
      where.isActive = true;
    }
    
    // Fetch server locations first to add them to the response
    const serverLocations = await prisma.serverLocation.findMany({
      where: { isActive: true },
      select: { id: true, name: true, description: true }
    });
    
    // Fetch bare metal server configurations from the database with GPU and RAM configurations
    let bareMetalServers;
    
    try {
      bareMetalServers = await prisma.bareMetalServerConfiguration.findMany({
        where,
        include: {
          GpuConfig: true, // Include GPU configurations
          RamConfig: true,  // Include RAM configurations
          StorageConfig: true  // Include Storage configurations
        },
        orderBy: {
          price: 'asc'
        }
      });
      
      // Enhance the response with location information
      bareMetalServers = bareMetalServers.map(server => {
        const enhancedServer = { ...server } as any;
        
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
      
      return new NextResponse(JSON.stringify(bareMetalServers), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (err) {
      console.log('Error fetching server configurations:', err);
      
      // Fallback simplified query
      bareMetalServers = await prisma.bareMetalServerConfiguration.findMany({
        where,
        orderBy: {
          price: 'asc'
        }
      });
      
      return new NextResponse(JSON.stringify(bareMetalServers), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error: any) {
    return createErrorResponse(error, { context: 'Bare Metal Server - GET' });
  }
}

// POST: Create a new bare metal server config
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || session.user?.role !== 'admin') {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get request body
    const body = await req.json();
    const { 
      name, 
      description,
      cpuModel,
      cpu, 
      ram,
      ramType,
      storage,
      bandwidth,
      port,
      price,
      gpu,
      locationId,
      locationPrice,
      isActive = true,
      gpuConfigs = [],
      ramConfigs = [],
      storageConfigs = [],
      baseRam,
      baseStorage
    } = body;
    
    // Validate required fields
    if (!name || !cpu || !ram || !storage || !bandwidth || price === undefined) {
      return new NextResponse(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Prepare location data
    const formattedLocationId = Array.isArray(locationId) ? JSON.stringify(locationId) : locationId;
    const formattedLocationPrice = Array.isArray(locationPrice) ? JSON.stringify(locationPrice) : locationPrice;
    
    // Create new bare metal server with GPU, RAM and Storage configs
    const createdServer = await prisma.bareMetalServerConfiguration.create({
      data: {
        name,
        description: description || '',
        cpuModel: cpuModel || null,
        cpu,
        ram,
        ramType: ramType || null,
        storage,
        bandwidth,
        port: port || null,
        price,
        locationId: formattedLocationId,
        locationPrice: formattedLocationPrice,
        isActive,
        baseRam: baseRam || ram,
        baseStorage: baseStorage || storage,
        GpuConfig: {
          create: gpuConfigs.map(config => ({
            id: config.id || `gpu-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            name: config.name,
            price: Number(config.price),
            isActive: config.isActive !== undefined ? config.isActive : true,
            updatedAt: new Date()
          }))
        },
        RamConfig: {
          create: ramConfigs.map(config => ({
            size: Number(config.size),
            price: Number(config.price),
            isActive: config.isActive !== undefined ? config.isActive : true
          }))
        },
        StorageConfig: {
          create: storageConfigs.map(config => ({
            size: Number(config.size),
            type: config.type || 'SSD',
            price: Number(config.price),
            isActive: config.isActive !== undefined ? config.isActive : true
          }))
        }
      },
      include: {
        GpuConfig: true,
        RamConfig: true,
        StorageConfig: true
      }
    });
    
    return new NextResponse(JSON.stringify(createdServer), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return createErrorResponse(error, { context: 'Bare Metal Server - POST' });
  }
}

// PUT: Update an existing bare metal server config
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || session.user?.role !== 'admin') {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get request body
    const body = await req.json();
    const { 
      id,
      name, 
      description,
      cpuModel,
      cpu, 
      ram,
      ramType,
      storage,
      bandwidth,
      port,
      price,
      gpu,
      locationId,
      locationPrice,
      isActive,
      gpuConfigs = [],
      ramConfigs = [],
      storageConfigs = [],
      baseRam,
      baseStorage
    } = body;
    
    // Validate required fields
    if (!id) {
      return new NextResponse(JSON.stringify({ error: 'Missing ID field' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if server exists
    const existingServer = await prisma.bareMetalServerConfiguration.findUnique({
      where: { id }
    });
    
    if (!existingServer) {
      return new NextResponse(JSON.stringify({ error: 'Server configuration not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Prepare location data
    const formattedLocationId = Array.isArray(locationId) ? JSON.stringify(locationId) : locationId;
    const formattedLocationPrice = Array.isArray(locationPrice) ? JSON.stringify(locationPrice) : locationPrice;
    
    // First delete existing configs (if we're updating them)
    if (gpuConfigs.length > 0) {
      await prisma.gpuConfig.deleteMany({
        where: {
          BareMetalServerConfiguration: {
            some: { id }
          }
        }
      });
    }
    
    if (ramConfigs.length > 0) {
      await prisma.ramConfig.deleteMany({
        where: {
          BareMetalServerConfiguration: {
            some: { id }
          }
        }
      });
    }
    
    if (storageConfigs.length > 0) {
      await prisma.storageConfig.deleteMany({
        where: {
          BareMetalServerConfiguration: {
            some: { id }
          }
        }
      });
    }
    
    // Prepare update data
    const updateData: any = {
      name: name !== undefined ? name : undefined,
      description: description !== undefined ? description : undefined,
      cpuModel: cpuModel !== undefined ? cpuModel : undefined,
      cpu: cpu !== undefined ? cpu : undefined,
      ram: ram !== undefined ? ram : undefined,
      ramType: ramType !== undefined ? ramType : undefined,
      storage: storage !== undefined ? storage : undefined,
      bandwidth: bandwidth !== undefined ? bandwidth : undefined,
      port: port !== undefined ? port : undefined,
      price: price !== undefined ? price : undefined,
      locationId: formattedLocationId !== undefined ? formattedLocationId : undefined,
      locationPrice: formattedLocationPrice !== undefined ? formattedLocationPrice : undefined,
      isActive: isActive !== undefined ? isActive : undefined,
      baseRam: baseRam !== undefined ? baseRam : undefined,
      baseStorage: baseStorage !== undefined ? baseStorage : undefined
    };
    
    // Add relations if configs are provided
    if (gpuConfigs.length > 0) {
      updateData.GpuConfig = {
        create: gpuConfigs.map((config: any) => ({
          id: config.id || `gpu-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          name: config.name,
          price: Number(config.price),
          isActive: config.isActive !== undefined ? config.isActive : true,
          updatedAt: new Date()
        }))
      };
    }
    
    if (ramConfigs.length > 0) {
      updateData.RamConfig = {
        create: ramConfigs.map((config: any) => ({
          size: Number(config.size),
          price: Number(config.price),
          isActive: config.isActive !== undefined ? config.isActive : true
        }))
      };
    }
    
    if (storageConfigs.length > 0) {
      updateData.StorageConfig = {
        create: storageConfigs.map((config: any) => ({
          size: Number(config.size),
          type: config.type || 'SSD',
          price: Number(config.price),
          isActive: config.isActive !== undefined ? config.isActive : true
        }))
      };
    }
    
    // Update the server and related configs
    const updatedServer = await prisma.bareMetalServerConfiguration.update({
      where: { id },
      data: updateData,
      include: {
        GpuConfig: true,
        RamConfig: true,
        StorageConfig: true
      }
    });
    
    return new NextResponse(JSON.stringify(updatedServer), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return createErrorResponse(error, { context: 'Bare Metal Server - PUT' });
  }
}

// DELETE: Remove a bare metal server config
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || session.user?.role !== 'admin') {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get ID from query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(JSON.stringify({ error: 'Missing ID parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if server exists
    const existingServer = await prisma.bareMetalServerConfiguration.findUnique({
      where: { id }
    });
    
    if (!existingServer) {
      return new NextResponse(JSON.stringify({ error: 'Server configuration not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Delete the bare metal server configuration
    // With proper relations defined in Prisma schema, the related
    // configs should be deleted automatically with cascading delete
    const deletedServer = await prisma.bareMetalServerConfiguration.delete({
      where: { id },
      include: {
        GpuConfig: true,
        RamConfig: true,
        StorageConfig: true
      }
    });
    
    return new NextResponse(JSON.stringify({ success: true, deletedServer }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return createErrorResponse(error, { context: 'Bare Metal Server - DELETE' });
  }
} 