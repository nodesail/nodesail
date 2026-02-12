import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import prismaUser from '@/lib/prisma-user';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[BACKUP] Creating local backup for download (user data only)...');

    // Backup only USER-CREATED data (not hardcoded configurations)
    const [
      services,
      pricingPlans,
      tierRequests,
      siteSettings,
    ] = await Promise.all([
      prisma.service.findMany(),
      prisma.pricingPlan.findMany(),
      prisma.tierRequest.findMany(),
      prisma.siteSettings.findMany(),
    ]);

    // Fetch USER database data
    const [
      users,
      accounts,
      sessions,
      verificationTokens,
      domainRequests,
    ] = await Promise.all([
      prismaUser.user.findMany(),
      prismaUser.account.findMany(),
      prismaUser.session.findMany(),
      prismaUser.verificationToken.findMany(),
      prismaUser.domainRequest.findMany(),
    ]);

    const backup = {
      version: '4.0', // Updated version for user-data-only backup
      timestamp: new Date().toISOString(),
      backupType: 'user-data-only',
      databases: {
        business: {
          services,
          pricingPlans,
          tierRequests,
          siteSettings,
        },
        users: {
          users,
          accounts,
          sessions,
          verificationTokens,
          domainRequests,
        },
      },
    };

    const jsonString = JSON.stringify(backup, null, 2);
    const buffer = Buffer.from(jsonString, 'utf-8');

    console.log(`[BACKUP] Backup created successfully. Size: ${(buffer.length / 1024).toFixed(2)} KB`);

    // Return as downloadable file
    const timestamp = new Date().toISOString().split('T')[0];
    const timeString = new Date().toISOString().split('T')[1].split('.')[0].replace(/:/g, '-');
    
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="nodesail.com-backup-${timestamp}-${timeString}.json"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Error creating local backup:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create backup' },
      { status: 500 }
    );
  }
}
