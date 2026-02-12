import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateBackupSchedule } from '@/lib/scheduled-backup';
import prisma from '@/lib/prisma';
import { cache } from '@/lib/redis';

// Disable caching for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// GET - Get current schedule
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const scheduleSettings = await prisma.siteSettings.findFirst({
      where: {
        key: 'backup_schedule',
        category: 'backup',
      },
    });

    const schedule = scheduleSettings?.value as any;

    return NextResponse.json(
      {
        enabled: schedule?.enabled || false,
        cron: schedule?.cron || '0 2 * * *',
        lastUpdated: schedule?.updatedAt || null,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching backup schedule:', error);
    return NextResponse.json(
      { error: 'Failed to fetch schedule' },
      { status: 500 }
    );
  }
}

// POST - Update schedule
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { enabled, cron } = body;

    if (typeof enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid enabled value' },
        { status: 400 }
      );
    }

    await updateBackupSchedule(enabled, cron);

    // Auto-invalidate backup cache
    await cache.del('backup:schedule');
    await cache.clearPattern('backup:*');

    return NextResponse.json({
      success: true,
      message: enabled ? 'Scheduled backup enabled' : 'Scheduled backup disabled',
      enabled,
      cron: cron || '0 2 * * *',
    });
  } catch (error) {
    console.error('Error updating backup schedule:', error);
    return NextResponse.json(
      { error: 'Failed to update schedule' },
      { status: 500 }
    );
  }
}
