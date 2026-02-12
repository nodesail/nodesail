import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const applications = await businessDb.application.findMany({
      where: {
        OR: [
          { type: 'free-tier' },
          { type: null } // Include legacy applications without type
        ]
      },
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        icon: true,
        isActive: true,
        displayOrder: true,
      },
      orderBy: [
        { displayOrder: 'asc' },
        { createdAt: 'desc' },
      ],
    });
    return NextResponse.json(applications);
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serverConfigs, ...appData } = body;

    const newApp = await businessDb.application.create({
      data: {
        name: appData.name,
        description: appData.description || '',
        category: appData.category || 'Application',
        icon: appData.icon || '',
        isActive: appData.isActive ?? true,
        price: 0,
        type: 'free-tier',
        serverConfigs: {
          create: serverConfigs?.map((config: any) => ({
            name: config.name,
            cpu: config.cpu.toString(),
            ram: config.ram.toString(),
            storage: config.storage.toString(),
            isActive: true,
          })) || [],
        },
      },
    });
    return NextResponse.json(newApp);
  } catch (error) {
    console.error('Failed to create application:', error);
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  }
}
