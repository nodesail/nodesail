import prisma from './prisma';
import { v4 as uuidv4 } from 'uuid';

export interface StorageConfig {
  id?: string;
  size: number;
  type: string;
  price: number;
  isActive?: boolean;
}

/**
 * Updates or creates storage options for a dedicated server
 */
export async function updateDedicatedServerStorageOptions(dedicatedServerId: string, storageConfigs: StorageConfig[]) {
  try {
    if (!dedicatedServerId || !storageConfigs || !Array.isArray(storageConfigs)) {
      console.error('Invalid parameters for updateDedicatedServerStorageOptions');
      return { success: false, error: 'Invalid parameters' };
    }

    // Delete existing storage configurations using raw query
    await prisma.$executeRaw`
      DELETE FROM "DedicatedServerStorageOption"
      WHERE "dedicatedServerId" = ${dedicatedServerId}
    `;

    const savedConfigs = [];

    // Create new storage configurations
    for (const config of storageConfigs) {
      try {
        // Check if we need to create a storage option first
        let storageOptionId = config.id;
        
        // If the storage config doesn't have a valid UUID (e.g., "storage-123456"), create a new AdditionalStorageOption
        if (!storageOptionId || storageOptionId.startsWith('storage-')) {
          const newStorageOption = await prisma.additionalStorageOption.create({
            data: {
              size: config.size,
              type: config.type || 'SSD',
              price: config.price,
              isActive: config.isActive !== false,
              serverType: 'dedicated'
            }
          });
          storageOptionId = newStorageOption.id;
          console.log('Created new storage option:', newStorageOption.id);
        }
        
        // Create the relation between dedicated server and storage option using raw SQL
        const newId = uuidv4();
        await prisma.$executeRaw`
          INSERT INTO "DedicatedServerStorageOption" (
            "id", "dedicatedServerId", "storageOptionId", "price", "isDefault", "createdAt", "updatedAt"
          ) VALUES (
            ${newId}, ${dedicatedServerId}, ${storageOptionId}, ${config.price}, false, NOW(), NOW()
          )
        `;
        
        savedConfigs.push({
          ...config,
          id: storageOptionId
        });
        
        console.log('Created dedicated server storage option:', newId);
      } catch (error) {
        console.error('Error creating storage configuration:', error);
      }
    }

    return { success: true, savedConfigs };
  } catch (error) {
    console.error('Error updating dedicated server storage options:', error);
    return { success: false, error };
  }
}

/**
 * Gets storage options for a dedicated server
 */
export async function getDedicatedServerStorageOptions(dedicatedServerId: string) {
  try {
    console.log(`Fetching storage options for dedicated server: ${dedicatedServerId}`);
    
    if (!dedicatedServerId) {
      console.error('Invalid server ID provided to getDedicatedServerStorageOptions');
      return { success: false, error: 'Invalid server ID', storageConfigs: [] };
    }

    // First check if the server exists
    const serverExists = await prisma.dedicatedServerConfiguration.findUnique({
      where: { id: dedicatedServerId }
    });

    if (!serverExists) {
      console.error(`Dedicated server with ID ${dedicatedServerId} not found`);
      return { success: false, error: 'Server not found', storageConfigs: [] };
    }
    
    console.log(`Found dedicated server: ${serverExists.name} (${dedicatedServerId})`);

    // Use a raw query to join the tables and get the storage options
    const storageOptions = await prisma.$queryRaw`
      SELECT 
        dso.id, 
        dso.price, 
        dso."isDefault",
        aso.id as "storageOptionId", 
        aso.size, 
        aso.type, 
        aso.price as "basePrice",
        aso."isActive"
      FROM "DedicatedServerStorageOption" as dso
      JOIN "AdditionalStorageOption" as aso ON dso."storageOptionId" = aso.id
      WHERE dso."dedicatedServerId" = ${dedicatedServerId}
      ORDER BY aso.size ASC
    `;
    
    // Format storage options for response
    const storageConfigs = Array.isArray(storageOptions) 
      ? storageOptions.map((option: any) => ({
          id: option.storageOptionId,
          size: option.size,
          type: option.type,
          price: option.price || option.basePrice,
          isActive: option.isActive,
          isDefault: option.isDefault
        }))
      : [];
    
    if (storageConfigs.length === 0) {
      console.warn(`No storage options found for dedicated server ${dedicatedServerId}. Check DedicatedServerStorageOption and AdditionalStorageOption tables.`);
    } else {
      console.log(`Found ${storageConfigs.length} storage options for dedicated server ${dedicatedServerId}:`);
      storageConfigs.forEach((config, index) => {
        console.log(`  ${index + 1}. ${config.size} GB ${config.type} ($${config.price.toFixed(2)})`);
      });
    }
    return { success: true, storageConfigs };
  } catch (error) {
    console.error('Error getting dedicated server storage options:', error);
    return { success: false, error, storageConfigs: [] };
  }
} 