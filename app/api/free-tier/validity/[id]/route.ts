import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
    });
    
    const validityPeriods = (setting?.value as any[]) || [];
    const index = validityPeriods.findIndex((v: any) => v.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'Validity period not found' }, { status: 404 });
    }
    
    validityPeriods[index] = { ...validityPeriods[index], ...body };
    
    await businessDb.siteSettings.update({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
      data: {
        value: validityPeriods,
      },
    });
    
    return NextResponse.json(validityPeriods[index]);
  } catch (error) {
    console.error('Failed to update validity period:', error);
    return NextResponse.json({ error: 'Failed to update validity period' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
    });
    
    const validityPeriods = (setting?.value as any[]) || [];
    const filtered = validityPeriods.filter((v: any) => v.id !== id);
    
    await businessDb.siteSettings.update({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
      data: {
        value: filtered,
      },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete validity period:', error);
    return NextResponse.json({ error: 'Failed to delete validity period' }, { status: 500 });
  }
}
