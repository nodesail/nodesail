import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// GET /api/pricing/server-location
// Get all server locations
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const isPublic = searchParams.get('public') === 'true';
    
    // For public access, we don't need to check authentication
    if (!isPublic) {
      // Check if user is authenticated and is an admin
      if (!session || !session.user || session.user.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }
    
    // Get all server locations
    // Cast prisma to any to avoid TypeScript errors while Prisma client is not updated
    let query: any = {};
    
    // For public access, only return active locations
    if (isPublic) {
      query = {
        where: { isActive: true },
        orderBy: {
          price: 'asc',
        },
      };
    } else {
      query = {
        orderBy: {
          name: 'asc',
        },
      };
    }
    
    const locations = await (prisma as any).serverLocation.findMany(query);
    
    // Map country codes to flag emojis for public access
    if (isPublic) {
      const locationsWithFlags = locations.map((location: any) => {
        // Function to get flag emoji
        const getFlagEmoji = (countryCode: string) => {
          // Handle special cases
          if (countryCode.toUpperCase() === 'EU') return '🇪🇺';
          
          // For ISO country codes, convert to regional indicator symbols
          const codePoints = countryCode
            .toUpperCase()
            .split('')
            .map(char => 127397 + char.charCodeAt(0));
          
          return String.fromCodePoint(...codePoints);
        };
        
        return {
          ...location,
          flag: getFlagEmoji(location.code),
        };
      });
      
      return NextResponse.json(locationsWithFlags);
    }
    
    return NextResponse.json(locations);
  } catch (error) {
    console.error('Error fetching server locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch server locations' },
      { status: 500 }
    );
  }
}

// POST /api/pricing/server-location
// Create a new server location
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Check if user is authenticated and is an admin
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get data from request body
    const data = await request.json();
    
    // Validate required fields
    if (!data.name || !data.code || !data.country) {
      return NextResponse.json(
        { error: 'Name, code, and country are required' },
        { status: 400 }
      );
    }
    
    // If this location is set as default, find any existing default location and unset it
    if (data.isDefault) {
      const existingDefault = await (prisma as any).serverLocation.findFirst({
        where: { isDefault: true },
      });
      
      if (existingDefault) {
        await (prisma as any).serverLocation.update({
          where: { id: existingDefault.id },
          data: { isDefault: false },
        });
      }
    }
    
    // Create new server location
    const newLocation = await (prisma as any).serverLocation.create({
      data: {
        name: data.name,
        code: data.code,
        country: data.country,
        description: data.description,
        price: data.price !== undefined ? parseFloat(data.price) : 0,
        isActive: data.isActive ?? true,
        isDefault: data.isDefault ?? false,
      },
    });
    
    return NextResponse.json(newLocation, { status: 201 });
  } catch (error) {
    console.error('Error creating server location:', error);
    return NextResponse.json(
      { error: 'Failed to create server location' },
      { status: 500 }
    );
  }
} 