import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// Define the server location type
type ServerLocation = {
  id: string;
  name: string;
  city?: string;
  region?: string;
  code?: string;
  pricingType: 'free' | 'paid';
  pricingPeriod?: 'one-time' | 'monthly';
  price?: number;
  isActive: boolean;
  isDefault?: boolean;
  serverType: string;
};

// Helper function to convert country code to flag emoji
const getFlagEmoji = (countryCode: string): string => {
  if (!countryCode || countryCode.length < 2) return '🌐';
  
  try {
    // Convert country code to regional indicator symbols
    const codePoints = [...countryCode.toUpperCase()]
      .map(char => 127397 + char.charCodeAt(0));
    
    return String.fromCodePoint(...codePoints);
  } catch (error) {
    console.warn('Error converting country code to flag:', error);
    return '🌐'; // Default globe emoji as fallback
  }
};

// Helper function to read locations from database
const readLocationsFromDatabase = async (): Promise<ServerLocation[]> => {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return [];
    }
    
    const locations = await db.serverLocation.findMany({
      where: { isActive: true },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'asc' }
      ]
    });
    
    // Transform database records to match expected format
    return locations.map(loc => ({
      id: loc.id,
      name: loc.name,
      city: loc.city || '',
      region: loc.region || '',
      code: loc.code || '',
      pricingType: (loc.pricingType as 'free' | 'paid') || 'free',
      pricingPeriod: (loc.pricingPeriod as 'one-time' | 'monthly') || 'one-time',
      price: loc.price || 0,
      isActive: loc.isActive,
      isDefault: loc.isDefault,
      serverType: loc.serverType || 'virtual'
    }));
  } catch (error) {
    console.error('Error reading server locations from database:', error);
    return [];
  }
};

// Helper function to write locations to database
const writeLocationToDatabase = async (location: ServerLocation): Promise<ServerLocation | null> => {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return null;
    }
    
    // If this location is set as default, unset any existing defaults for this server type
    if (location.isDefault) {
      await db.serverLocation.updateMany({
        where: { 
          serverType: location.serverType,
          isDefault: true,
          id: { not: location.id }
        },
        data: { isDefault: false }
      });
    }
    
    const savedLocation = await db.serverLocation.create({
      data: {
        id: location.id,
        name: location.name,
        description: location.city || '',
        city: location.city || '',
        region: location.region || '',
        code: location.code || '',
        country: location.name,
        countryCode: location.code || '',
        flag: getFlagEmoji(location.code || ''),
        serverType: location.serverType,
        pricingType: location.pricingType,
        pricingPeriod: location.pricingPeriod || 'one-time',
        price: location.price || 0,
        priceMultiplier: 1,
        isActive: location.isActive,
        isDefault: location.isDefault || false
      }
    });
    
    // Transform back to expected format
    return {
      id: savedLocation.id,
      name: savedLocation.name,
      city: savedLocation.city || '',
      region: savedLocation.region || '',
      code: savedLocation.code || '',
      pricingType: (savedLocation.pricingType as 'free' | 'paid') || 'free',
      pricingPeriod: (savedLocation.pricingPeriod as 'one-time' | 'monthly') || 'one-time',
      price: savedLocation.price || 0,
      isActive: savedLocation.isActive,
      isDefault: savedLocation.isDefault,
      serverType: savedLocation.serverType || 'virtual'
    };
  } catch (error) {
    console.error('Error writing server location to database:', error);
    return null;
  }
};

// Helper function to update location in database
const updateLocationInDatabase = async (location: ServerLocation): Promise<ServerLocation | null> => {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return null;
    }
    
    // If this location is set as default, unset any existing defaults for this server type
    if (location.isDefault) {
      await db.serverLocation.updateMany({
        where: { 
          serverType: location.serverType,
          isDefault: true,
          id: { not: location.id }
        },
        data: { isDefault: false }
      });
    }
    
    const updatedLocation = await db.serverLocation.update({
      where: { id: location.id },
      data: {
        name: location.name,
        description: location.city || '',
        city: location.city || '',
        region: location.region || '',
        code: location.code || '',
        country: location.name,
        countryCode: location.code || '',
        flag: getFlagEmoji(location.code || ''),
        serverType: location.serverType,
        pricingType: location.pricingType,
        pricingPeriod: location.pricingPeriod || 'one-time',
        price: location.price || 0,
        isActive: location.isActive,
        isDefault: location.isDefault || false
      }
    });
    
    // Transform back to expected format
    return {
      id: updatedLocation.id,
      name: updatedLocation.name,
      city: updatedLocation.city || '',
      region: updatedLocation.region || '',
      code: updatedLocation.code || '',
      pricingType: (updatedLocation.pricingType as 'free' | 'paid') || 'free',
      pricingPeriod: (updatedLocation.pricingPeriod as 'one-time' | 'monthly') || 'one-time',
      price: updatedLocation.price || 0,
      isActive: updatedLocation.isActive,
      isDefault: updatedLocation.isDefault,
      serverType: updatedLocation.serverType || 'virtual'
    };
  } catch (error) {
    console.error('Error updating server location in database:', error);
    return null;
  }
};

// Helper function to delete location from database
const deleteLocationFromDatabase = async (id: string): Promise<boolean> => {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return false;
    }
    
    await db.serverLocation.delete({
      where: { id }
    });
    return true;
  } catch (error) {
    console.error('Error deleting server location from database:', error);
    return false;
  }
};

// GET endpoint to retrieve server locations
export async function GET(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    const { searchParams } = new URL(request.url);
    const serverType = searchParams.get('serverType');
    const id = searchParams.get('id');
    
    const locations = await readLocationsFromDatabase();
    
    if (id) {
      // Return a specific location by ID
      const location = locations.find(loc => loc.id === id);
      
      if (!location) {
        return NextResponse.json({ error: 'Location not found' }, { status: 404 });
      }
      
      return NextResponse.json(location);
    }
    
    if (serverType) {
      // Filter locations by server type
      const filteredLocations = locations.filter(loc => loc.serverType === serverType);
      return NextResponse.json(filteredLocations);
    }
    
    // Return all locations if no filters applied
    return NextResponse.json(locations);
  } catch (error) {
    console.error('Error handling GET request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST endpoint to create a new server location
export async function POST(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.serverType || !body.pricingType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Create new location with UUID
    const newLocation: ServerLocation = {
      id: uuidv4(),
      name: body.name,
      city: body.city || '',
      region: body.region || '',
      code: body.code || '',
      pricingType: body.pricingType,
      pricingPeriod: body.pricingPeriod || 'one-time',
      price: body.pricingType === 'paid' ? (body.price || 0) : undefined,
      isActive: body.isActive !== undefined ? body.isActive : true,
      isDefault: body.isDefault || false,
      serverType: body.serverType
    };
    
    // Write to database
    const savedLocation = await writeLocationToDatabase(newLocation);
    
    if (!savedLocation) {
      return NextResponse.json({ error: 'Failed to create location' }, { status: 500 });
    }
    
    return NextResponse.json(savedLocation, { status: 201 });
  } catch (error) {
    console.error('Error handling POST request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT endpoint to update an existing server location
export async function PUT(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    const body = await request.json();
    
    // Validate required fields
    if (!body.id || !body.name || !body.serverType || !body.pricingType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Update the location
    const updatedLocationData: ServerLocation = {
      id: body.id,
      name: body.name,
      city: body.city || '',
      region: body.region || '',
      code: body.code || '',
      pricingType: body.pricingType,
      pricingPeriod: body.pricingPeriod || 'one-time',
      price: body.pricingType === 'paid' ? (body.price || 0) : undefined,
      isActive: body.isActive !== undefined ? body.isActive : true,
      isDefault: body.isDefault || false,
      serverType: body.serverType
    };
    
    // Update in database
    const updatedLocation = await updateLocationInDatabase(updatedLocationData);
    
    if (!updatedLocation) {
      return NextResponse.json({ error: 'Failed to update location' }, { status: 500 });
    }
    
    return NextResponse.json(updatedLocation);
  } catch (error) {
    console.error('Error handling PUT request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE endpoint to remove a server location
export async function DELETE(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Missing location ID' }, { status: 400 });
    }
    
    // Delete from database
    const success = await deleteLocationFromDatabase(id);
    
    if (!success) {
      return NextResponse.json({ error: 'Location not found or failed to delete' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Location deleted successfully' });
  } catch (error) {
    console.error('Error handling DELETE request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 