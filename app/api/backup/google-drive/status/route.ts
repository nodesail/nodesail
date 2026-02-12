import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get tokens from database
    const tokenRecord = await prisma.siteSettings.findFirst({
      where: {
        key: 'google_drive_tokens',
        category: 'backup',
      },
    });

    if (!tokenRecord) {
      return NextResponse.json({
        connected: false,
      });
    }

    const tokens = tokenRecord.value as any;

    // Get last backup info
    const lastBackupRecord = await prisma.siteSettings.findFirst({
      where: {
        key: 'last_google_drive_backup',
        category: 'backup',
      },
    });

    return NextResponse.json({
      connected: true,
      email: tokens.email,
      lastBackup: lastBackupRecord ? (lastBackupRecord.value as any).timestamp : null,
      folderName: 'nodesail',
    });
  } catch (error) {
    console.error('Error fetching Google Drive status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch status' },
      { status: 500 }
    );
  }
}
