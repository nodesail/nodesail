import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Get enabled options status for a specific server type
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const serverType = searchParams.get('serverType');

    if (!serverType) {
      return NextResponse.json(
        { error: 'Server type is required' },
        { status: 400 }
      );
    }

    // All options are always enabled now
    return NextResponse.json({
      storage: true,
      ipv4: true,
      bandwidth: true,
      backup: true,
      kvm: true,
    });
    
  } catch (error) {
    console.error('Error fetching enabled options:', error);
    return NextResponse.json(
      { error: 'Failed to fetch enabled options' },
      { status: 500 }
    );
  }
}

// Update the enabled status for an option type
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    // Check if user is authenticated and is an admin
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { serverType, optionType, enabled } = await request.json();

    if (!serverType || !optionType) {
      return NextResponse.json(
        { error: 'Server type and option type are required' },
        { status: 400 }
      );
    }

    // Make sure option type is valid
    if (!['storage', 'ipv4', 'bandwidth', 'backup', 'kvm'].includes(optionType)) {
      return NextResponse.json(
        { error: 'Invalid option type' },
        { status: 400 }
      );
    }

    // Find existing config or create a new one
    let config = await prisma.additionalOptionsConfig.findFirst({
      where: {
        serverType: serverType,
      },
    });

    // Construct the update data based on which option type is being updated
    const updateData: Record<string, boolean> = {};
    
    switch (optionType) {
      case 'storage':
        updateData.storageEnabled = enabled;
        break;
      case 'ipv4':
        updateData.ipv4Enabled = enabled;
        break;
      case 'bandwidth':
        updateData.bandwidthEnabled = enabled;
        break;
      case 'backup':
        updateData.backupEnabled = enabled;
        break;
      case 'kvm':
        updateData.kvmEnabled = enabled;
        break;
    }

    // Update or create the configuration
    if (config) {
      config = await prisma.additionalOptionsConfig.update({
        where: {
          id: config.id,
        },
        data: updateData,
      });
    } else {
      // Initialize with all enabled except the one we're explicitly changing
      const initialData = {
        serverType: serverType,
        storageEnabled: optionType === 'storage' ? enabled : true,
        ipv4Enabled: optionType === 'ipv4' ? enabled : true,
        bandwidthEnabled: optionType === 'bandwidth' ? enabled : true,
        backupEnabled: optionType === 'backup' ? enabled : true,
        kvmEnabled: optionType === 'kvm' ? enabled : true,
      };
      
      config = await prisma.additionalOptionsConfig.create({
        data: initialData,
      });
    }

    return NextResponse.json({
      success: true,
      enabled: enabled,
      optionType: optionType,
      serverType: serverType
    });
  } catch (error) {
    console.error('Error updating enabled option:', error);
    return NextResponse.json(
      { error: 'Failed to update enabled option' },
      { status: 500 }
    );
  }
} 