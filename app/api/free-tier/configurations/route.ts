import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const configurations = await businessDb.serverConfiguration.findMany({
      where: {
        isFree: true,
      },
      select: {
        id: true,
        name: true,
        cpu: true,
        ram: true,
        storage: true,
        bandwidth: true,
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json(configurations);
  } catch (error) {
    console.error('Failed to fetch configurations:', error);
    return NextResponse.json({ error: 'Failed to fetch configurations' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newConfig = await businessDb.serverConfiguration.create({
      data: {
        name: body.name,
        cpu: body.cpu,
        ram: body.ram,
        storage: body.storage,
        bandwidth: body.bandwidth,
        isActive: body.isActive ?? true,
        isFree: true,
        price: 0,
      },
    });
    return NextResponse.json(newConfig);
  } catch (error) {
    console.error('Failed to create configuration:', error);
    return NextResponse.json({ error: 'Failed to create configuration' }, { status: 500 });
  }
}
