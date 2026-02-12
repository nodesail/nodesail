import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Define a type for service price option
type PriceOption = {
  id?: string;
  name: string;
  price: number;
  isDefault: boolean;
};

// GET /api/pricing/additional-services
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const isPublic = searchParams.get('public') === 'true';
    
    // Only check authentication for non-public requests
    if (!isPublic) {
      const session = await getServerSession(authOptions);
      if (!session || session.user.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // Get all additional services with their price options
    const services = await prisma.additionalService.findMany({
      where: {
        ...(isPublic ? { isActive: true } : {})
      },
      include: {
        priceOptions: true
      },
      orderBy: {
        price: 'asc'
      }
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error('Error fetching additional services:', error);
    return NextResponse.json({ error: 'Failed to fetch additional services' }, { status: 500 });
  }
}

// POST /api/pricing/additional-services
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = await request.json();
    
    // Validate required fields
    if (!data.name || typeof data.price !== 'number') {
      return NextResponse.json({ error: 'Name and price are required' }, { status: 400 });
    }
    
    // Handle different service types
    const serviceType = data.serviceType || 'regular';
    
    // Create new additional service
    const service = await prisma.additionalService.create({
      data: {
        name: data.name,
        description: data.description || '',
        price: data.price,
        icon: data.icon || '',
        isActive: data.isActive !== undefined ? data.isActive : true,
        serviceType: serviceType,
        // Create price options for dropdown type services
        ...(serviceType === 'dropdown' && data.priceOptions && {
          priceOptions: {
            create: data.priceOptions.map((option: PriceOption) => ({
              name: option.name,
              price: option.price,
              isDefault: option.isDefault || false
            }))
          }
        })
      },
      include: {
        priceOptions: true
      }
    });
    
    return NextResponse.json(service);
  } catch (error) {
    console.error('Error creating additional service:', error);
    return NextResponse.json({ error: 'Failed to create additional service' }, { status: 500 });
  }
} 