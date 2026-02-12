import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const text = await file.text();
    const backup = JSON.parse(text);

    if (!backup.version || !backup.data) {
      return NextResponse.json(
        { error: 'Invalid backup file format' },
        { status: 400 }
      );
    }

    let recordsRestored = 0;

    // Restore data in correct order (respecting foreign key constraints)
    // First, clear existing data (in reverse order of dependencies)
    await prisma.$transaction(async (tx) => {
      // Delete dependent records first
      await tx.pricingPlan.deleteMany({});
      await tx.service.deleteMany({});
      await tx.tierRequest.deleteMany({});
      
      // Delete configuration data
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

    // Restore data in correct order
    await prisma.$transaction(async (tx) => {
      // Restore independent tables first
      if (backup.data.serviceTypes?.length) {
        await tx.serviceType.createMany({ data: backup.data.serviceTypes, skipDuplicates: true });
        recordsRestored += backup.data.serviceTypes.length;
      }

      if (backup.data.siteSettings?.length) {
        await tx.siteSettings.createMany({ data: backup.data.siteSettings, skipDuplicates: true });
        recordsRestored += backup.data.siteSettings.length;
      }

      // Restore configuration data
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

      // Restore dependent tables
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
    console.error('Restore error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to restore backup' },
      { status: 500 }
    );
  }
}
