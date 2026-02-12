import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { serverConfigs, ...appData } = body;

    // Delete existing server configs
    await businessDb.applicationServerConfig.deleteMany({
      where: { applicationId: id },
    });

    // Update application and create new server configs
    const updatedApp = await businessDb.application.update({
      where: { id },
      data: {
        name: appData.name,
        description: appData.description || '',
        category: appData.category || 'Application',
        icon: appData.icon || '',
        isActive: appData.isActive ?? true,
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
    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error('Failed to update application:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await businessDb.application.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete application:', error);
    return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 });
  }
}
