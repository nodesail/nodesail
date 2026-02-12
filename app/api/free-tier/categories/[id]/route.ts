import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
    });
    
    const categories = (setting?.value as any[]) || [];
    const index = categories.findIndex((c: any) => c.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    
    categories[index] = { ...categories[index], ...body };
    
    await businessDb.siteSettings.update({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
      data: {
        value: categories,
      },
    });
    
    return NextResponse.json(categories[index]);
  } catch (error) {
    console.error('Failed to update category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
    });
    
    const categories = (setting?.value as any[]) || [];
    const filtered = categories.filter((c: any) => c.id !== id);
    
    await businessDb.siteSettings.update({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
      data: {
        value: filtered,
      },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
