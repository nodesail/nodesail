import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const setting = await businessDb.siteSettings.findUnique({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
    });
    
    const validityPeriods = setting?.value || [];
    return NextResponse.json(validityPeriods);
  } catch (error) {
    console.error('Failed to fetch validity periods:', error);
    return NextResponse.json({ error: 'Failed to fetch validity periods' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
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
    const newValidity = {
      id: Date.now().toString(),
      days: body.days,
      description: body.description,
      isActive: body.isActive ?? true,
    };
    
    validityPeriods.push(newValidity);
    
    await businessDb.siteSettings.upsert({
      where: {
        key_category: {
          key: 'free-tier-validity',
          category: 'free-tier',
        },
      },
      create: {
        key: 'free-tier-validity',
        category: 'free-tier',
        value: validityPeriods,
      },
      update: {
        value: validityPeriods,
      },
    });
    
    return NextResponse.json(newValidity);
  } catch (error) {
    console.error('Failed to create validity period:', error);
    return NextResponse.json({ error: 'Failed to create validity period' }, { status: 500 });
  }
}
