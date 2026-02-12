import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const updatedConfig = await businessDb.serverConfiguration.update({
      where: { id },
      data: {
        name: body.name,
        cpu: body.cpu,
        ram: body.ram,
        storage: body.storage,
        bandwidth: body.bandwidth,
        isActive: body.isActive,
      },
    });
    
    return NextResponse.json(updatedConfig);
  } catch (error) {
    console.error('Failed to update configuration:', error);
    return NextResponse.json({ error: 'Failed to update configuration' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await businessDb.serverConfiguration.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete configuration:', error);
    return NextResponse.json({ error: 'Failed to delete configuration' }, { status: 500 });
  }
}
