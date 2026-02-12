import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const applications = await businessDb.application.findMany({
      where: {
        isActive: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}
