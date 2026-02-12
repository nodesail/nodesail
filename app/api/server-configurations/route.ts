import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isFree = searchParams.get('isFree');

    const where: any = {
      isActive: true
    };

    if (isFree === 'true') {
      where.isFree = true;
    }

    const configurations = await businessDb.serverConfiguration.findMany({
      where,
      orderBy: {
        price: 'asc'
      }
    });

    return NextResponse.json(configurations);
  } catch (error) {
    console.error('Error fetching server configurations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch server configurations' },
      { status: 500 }
    );
  }
}
