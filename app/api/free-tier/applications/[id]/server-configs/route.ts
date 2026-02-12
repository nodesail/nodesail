import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const configs = await businessDb.applicationServerConfig.findMany({
      where: {
        applicationId: id,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    return NextResponse.json(configs);
  } catch (error) {
    console.error('Failed to fetch server configs:', error);
    return NextResponse.json({ error: 'Failed to fetch server configs' }, { status: 500 });
  }
}
