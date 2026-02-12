import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/auth-options';
import { businessDb } from '@/lib/db';
import { userDb } from '@/lib/user-db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in to save configurations.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      configurationId,
      serverType,
      serverConfigurationId,
      dedicatedServerId,
      operatingSystemId,
      controlPanelId,
      billingCycleId,
      serverLocationId,
      additionalBandwidthId,
      additionalIpv4Id,
      totalPrice,
      configurationData
    } = body;

    // Handle admin user case - check if user exists in user database
    let userId = session.user.id;
    if (session.user.id === 'admin-env') {
      // For admin users authenticated via environment variables,
      // either create the admin user or set userId to null
      try {
        const adminUser = await userDb.user.findUnique({
          where: { email: session.user.email! }
        });
        
        if (!adminUser) {
          // Create admin user in user database
          const newAdminUser = await userDb.user.create({
            data: {
              email: session.user.email!,
              name: session.user.name || 'Admin',
              role: 'admin',
              emailVerified: new Date()
            }
          });
          userId = newAdminUser.id;
        } else {
          userId = adminUser.id;
        }
      } catch (error) {
        console.error('Error handling admin user:', error);
        // Fallback: use a default admin user ID or skip userId
        userId = session.user.id;
      }
    }

    // Create the pricing plan record in business database
    const savedConfiguration = await businessDb.pricingPlan.create({
      data: {
        id: configurationId,
        userId: userId || undefined, // Handle null case
        serverType,
        serverConfigurationId,
        dedicatedServerId,
        operatingSystemId,
        controlPanelId,
        billingCycleId,
        serverLocationId,
        additionalBandwidthId,
        additionalIpv4Id,
        totalPrice,
        configurationData
      }
     });

    return NextResponse.json({
      success: true,
      configurationId: savedConfiguration.id,
      message: 'Configuration saved successfully'
    });

  } catch (error) {
    console.error('Error saving configuration:', error);
    return NextResponse.json(
      { error: 'Failed to save configuration' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const configId = searchParams.get('id');
    const isAdmin = session.user.role === 'admin';

    if (configId) {
      // Get specific configuration from business database
      const configuration = await businessDb.pricingPlan.findUnique({
        where: { id: configId },
        include: {
          serverConfiguration: true,
          dedicatedServer: true,
          operatingSystem: true,
          controlPanel: true,
          applications: true,
          billingCycle: true
        }
      });

      if (!configuration) {
        return NextResponse.json(
          { error: 'Configuration not found' },
          { status: 404 }
        );
      }

      // Get user information from user database if configuration has a userId
      let userInfo = null;
      if (configuration.userId) {
        try {
          userInfo = await userDb.user.findUnique({
            where: { id: configuration.userId },
            select: {
              id: true,
              name: true,
              email: true
            }
          });
        } catch (error) {
          console.warn('Could not fetch user info for configuration:', error);
        }
      }

      // Check if user can access this configuration
      if (!isAdmin && configuration.userId !== session.user.id) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }

      return NextResponse.json({ 
        configuration: {
          ...configuration,
          user: userInfo
        }
      });
    } else {
      // Get all configurations (admin only) or user's configurations from business database
      const where = isAdmin ? {} : { userId: session.user.id };
      
      const configurations = await businessDb.pricingPlan.findMany({
        where,
        include: {
          serverConfiguration: true,
          dedicatedServer: true,
          operatingSystem: true,
          controlPanel: true,
          billingCycle: true,
          BareMetalServerConfiguration: true,
          storageServer: true,
          objectStoragePlan: true,
          applications: true,
          selectedGpu: true,
          selectedRam: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      // Get user information for each configuration from user database
      const configurationsWithUsers = await Promise.all(
        configurations.map(async (config) => {
          let userInfo = null;
          if (config.userId) {
            try {
              userInfo = await userDb.user.findUnique({
                where: { id: config.userId },
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              });
            } catch (error) {
              console.warn('Could not fetch user info for configuration:', config.id, error);
            }
          }
          return {
            ...config,
            user: userInfo
          };
        })
      );

      return NextResponse.json({ configurations: configurationsWithUsers });
    }

  } catch (error) {
    console.error('Error fetching configurations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configurations' },
      { status: 500 }
    );
  }
}