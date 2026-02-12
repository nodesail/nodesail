import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
    });
    
    const categories = setting?.value || [];
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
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
    const newCategory = {
      id: Date.now().toString(),
      name: body.name,
      description: body.description,
      isActive: body.isActive ?? true,
    };
    
    categories.push(newCategory);
    
    await businessDb.siteSettings.upsert({
      where: {
        key_category: {
          key: 'free-tier-categories',
          category: 'free-tier',
        },
      },
      create: {
        key: 'free-tier-categories',
        category: 'free-tier',
        value: categories,
      },
      update: {
        value: categories,
      },
    });
    
    return NextResponse.json(newCategory);
  } catch (error) {
    console.error('Failed to create category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
