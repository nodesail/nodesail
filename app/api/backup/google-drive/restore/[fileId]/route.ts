import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { google } from 'googleapis';
import prisma from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { fileId } = await params;

    // Get tokens from database
    const tokenRecord = await prisma.siteSettings.findFirst({
      where: {
        key: 'google_drive_tokens',
        category: 'backup',
      },
    });

    if (!tokenRecord) {
      return NextResponse.json(
        { error: 'Google Drive not connected' },
        { status: 400 }
      );
    }

    const tokens = tokenRecord.value as any;

    // Setup OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.BACKUP_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date,
    });

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    // Download file
    const response = await drive.files.get(
      {
        fileId: fileId,
        alt: 'media',
      },
      { responseType: 'stream' }
    );

    // Convert stream to string
    const chunks: any[] = [];
    for await (const chunk of response.data as any) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const text = buffer.toString('utf-8');
    const backup = JSON.parse(text);

    if (!backup.version || !backup.data) {
      return NextResponse.json(
        { error: 'Invalid backup file format' },
        { status: 400 }
      );
    }

    let recordsRestored = 0;

    // Clear existing data
    await prisma.$transaction(async (tx) => {
      await tx.pricingPlan.deleteMany({});
      await tx.service.deleteMany({});
      await tx.tierRequest.deleteMany({});
      await tx.additionalService.deleteMany({});
      await tx.billingCycle.deleteMany({});
      await tx.serverLocation.deleteMany({});
      await tx.application.deleteMany({});
      await tx.controlPanel.deleteMany({});
      await tx.operatingSystem.deleteMany({});
      await tx.serverConfiguration.deleteMany({});
      await tx.serviceType.deleteMany({});
      await tx.siteSettings.deleteMany({});
    });

    // Restore data
    await prisma.$transaction(async (tx) => {
      if (backup.data.serviceTypes?.length) {
        await tx.serviceType.createMany({ data: backup.data.serviceTypes, skipDuplicates: true });
        recordsRestored += backup.data.serviceTypes.length;
      }

      if (backup.data.siteSettings?.length) {
        await tx.siteSettings.createMany({ data: backup.data.siteSettings, skipDuplicates: true });
        recordsRestored += backup.data.siteSettings.length;
      }

      if (backup.data.serverConfigurations?.length) {
        await tx.serverConfiguration.createMany({ data: backup.data.serverConfigurations, skipDuplicates: true });
        recordsRestored += backup.data.serverConfigurations.length;
      }

      if (backup.data.operatingSystems?.length) {
        await tx.operatingSystem.createMany({ data: backup.data.operatingSystems, skipDuplicates: true });
        recordsRestored += backup.data.operatingSystems.length;
      }

      if (backup.data.controlPanels?.length) {
        await tx.controlPanel.createMany({ data: backup.data.controlPanels, skipDuplicates: true });
        recordsRestored += backup.data.controlPanels.length;
      }

      if (backup.data.applications?.length) {
        await tx.application.createMany({ data: backup.data.applications, skipDuplicates: true });
        recordsRestored += backup.data.applications.length;
      }

      if (backup.data.serverLocations?.length) {
        await tx.serverLocation.createMany({ data: backup.data.serverLocations, skipDuplicates: true });
        recordsRestored += backup.data.serverLocations.length;
      }

      if (backup.data.billingCycles?.length) {
        await tx.billingCycle.createMany({ data: backup.data.billingCycles, skipDuplicates: true });
        recordsRestored += backup.data.billingCycles.length;
      }

      if (backup.data.additionalServices?.length) {
        await tx.additionalService.createMany({ data: backup.data.additionalServices, skipDuplicates: true });
        recordsRestored += backup.data.additionalServices.length;
      }

      if (backup.data.services?.length) {
        await tx.service.createMany({ data: backup.data.services, skipDuplicates: true });
        recordsRestored += backup.data.services.length;
      }

      if (backup.data.pricingPlans?.length) {
        await tx.pricingPlan.createMany({ data: backup.data.pricingPlans, skipDuplicates: true });
        recordsRestored += backup.data.pricingPlans.length;
      }

      if (backup.data.tierRequests?.length) {
        await tx.tierRequest.createMany({ data: backup.data.tierRequests, skipDuplicates: true });
        recordsRestored += backup.data.tierRequests.length;
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Backup restored successfully',
      recordsRestored,
      timestamp: backup.timestamp,
    });
  } catch (error) {
    console.error('Error restoring backup:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to restore backup' },
      { status: 500 }
    );
  }
}
