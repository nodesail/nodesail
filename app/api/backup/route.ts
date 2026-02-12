import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import prismaUser from '@/lib/prisma-user';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch COMPLETE backup - ALL tables
    const [
      services,
      serviceTypes,
      serverConfigurations,
      serverConfigStorageOptions,
      operatingSystems,
      osVersions,
      controlPanels,
      controlPanelVersions,
      applications,
      applicationVersions,
      applicationServerConfigs,
      serverLocations,
      billingCycles,
      additionalServices,
      servicePriceOptions,
      siteSettings,
      systemLogs,
      pricingPlans,
      tierRequests,
      dedicatedServerConfigurations,
      dedicatedServerStorageOptions,
      dedicatedServerGPUs,
      dedicatedServerRAMs,
      storageServerConfigurations,
      bareMetalServerConfigurations,
      objectStoragePlans,
      additionalStorageOptions,
      additionalIPv4Options,
      additionalIPv6Options,
      additionalPortOptions,
      additionalBandwidthOptions,
      backupSpaceOptions,
      kvmOptions,
      gpuConfigs,
      ramConfigs,
      storageConfigs,
      customStorageSizes,
      additionalOptionsConfigs,
    ] = await Promise.all([
      prisma.service.findMany(),
      prisma.serviceType.findMany(),
      prisma.serverConfiguration.findMany(),
      prisma.serverConfigStorageOption.findMany(),
      prisma.operatingSystem.findMany(),
      prisma.oSVersion.findMany(),
      prisma.controlPanel.findMany(),
      prisma.controlPanelVersion.findMany(),
      prisma.application.findMany(),
      prisma.applicationVersion.findMany(),
      prisma.applicationServerConfig.findMany(),
      prisma.serverLocation.findMany(),
      prisma.billingCycle.findMany(),
      prisma.additionalService.findMany(),
      prisma.servicePriceOption.findMany(),
      prisma.siteSettings.findMany(),
      prisma.systemLog.findMany(),
      prisma.pricingPlan.findMany(),
      prisma.tierRequest.findMany(),
      prisma.dedicatedServerConfiguration.findMany(),
      prisma.dedicatedServerStorageOption.findMany(),
      prisma.dedicatedServerGPU.findMany(),
      prisma.dedicatedServerRAM.findMany(),
      prisma.storageServerConfiguration.findMany(),
      prisma.bareMetalServerConfiguration.findMany(),
      prisma.objectStoragePlan.findMany(),
      prisma.additionalStorageOption.findMany(),
      prisma.additionalIPv4Option.findMany(),
      prisma.additionalIPv6Option.findMany(),
      prisma.additionalPortOption.findMany(),
      prisma.additionalBandwidthOption.findMany(),
      prisma.backupSpaceOption.findMany(),
      prisma.kvmOption.findMany(),
      prisma.gpuConfig.findMany(),
      prisma.ramConfig.findMany(),
      prisma.storageConfig.findMany(),
      prisma.customStorageSize.findMany(),
      prisma.additionalOptionsConfig.findMany(),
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
      version: '3.0', // Complete backup with both databases
      timestamp: new Date().toISOString(),
      databases: {
        business: {
          services,
          serviceTypes,
          serverConfigurations,
          serverConfigStorageOptions,
          operatingSystems,
          osVersions,
          controlPanels,
          controlPanelVersions,
          applications,
          applicationVersions,
          applicationServerConfigs,
          serverLocations,
          billingCycles,
          additionalServices,
          servicePriceOptions,
          siteSettings,
          systemLogs,
          pricingPlans,
          tierRequests,
          dedicatedServerConfigurations,
          dedicatedServerStorageOptions,
          dedicatedServerGPUs,
          dedicatedServerRAMs,
          storageServerConfigurations,
          bareMetalServerConfigurations,
          objectStoragePlans,
          additionalStorageOptions,
          additionalIPv4Options,
          additionalIPv6Options,
          additionalPortOptions,
          additionalBandwidthOptions,
          backupSpaceOptions,
          kvmOptions,
          gpuConfigs,
          ramConfigs,
          storageConfigs,
          customStorageSizes,
          additionalOptionsConfigs,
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
    const buffer = Buffer.from(jsonString);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="backup-${new Date().toISOString().split('T')[0]}.json"`,
      },
    });
  } catch (error) {
    console.error('Backup error:', error);
    return NextResponse.json(
      { error: 'Failed to create backup' },
      { status: 500 }
    );
  }
}
