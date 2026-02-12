const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Seeding dedicated server storage options...');

    // First, create some additional storage options if they don't exist
    const storageOptions = [
      { size: 500, type: 'SSD', price: 19.99, serverType: 'dedicated' },
      { size: 1000, type: 'SSD', price: 39.99, serverType: 'dedicated' },
      { size: 2000, type: 'SSD', price: 69.99, serverType: 'dedicated' },
      { size: 500, type: 'NVMe', price: 29.99, serverType: 'dedicated' },
      { size: 1000, type: 'NVMe', price: 59.99, serverType: 'dedicated' },
      { size: 2000, type: 'NVMe', price: 99.99, serverType: 'dedicated' },
    ];

    for (const option of storageOptions) {
      const existing = await prisma.additionalStorageOption.findFirst({
        where: {
          size: option.size,
          type: option.type,
          serverType: option.serverType
        }
      });

      if (!existing) {
        await prisma.additionalStorageOption.create({
          data: {
            size: option.size,
            type: option.type,
            price: option.price,
            serverType: option.serverType,
            isActive: true
          }
        });
        console.log(`Created storage option: ${option.size}GB ${option.type} for $${option.price}`);
      } else {
        console.log(`Storage option already exists: ${option.size}GB ${option.type}`);
      }
    }

    // Get all dedicated servers
    const dedicatedServers = await prisma.dedicatedServerConfiguration.findMany();
    console.log(`Found ${dedicatedServers.length} dedicated servers`);

    if (dedicatedServers.length === 0) {
      console.log('No dedicated servers found. Creating a sample server...');
      
      // Create a sample dedicated server if none exist
      const sampleServer = await prisma.dedicatedServerConfiguration.create({
        data: {
          name: 'Sample Dedicated Server',
          description: 'AMD EPYC 7282 2.8 GHz',
          cpu: 8,
          cpuModel: 'AMD EPYC 7282 2.8 GHz',
          ram: 64,
          storage: 2000,
          bandwidth: 32,
          port: '1 Gbps',
          price: 99.99,
          isActive: true,
          dataTransferNote: 'Unlimited Available'
        }
      });
      
      dedicatedServers.push(sampleServer);
    }

    // Get all storage options
    const allStorageOptions = await prisma.additionalStorageOption.findMany({
      where: {
        serverType: 'dedicated',
        isActive: true
      }
    });

    // For each dedicated server, add some storage options
    for (const server of dedicatedServers) {
      // Check if server already has storage options
      try {
        // Since DedicatedServerStorageOption is not directly accessible via prisma client typings
        // Use raw query to check for existing options
        const existingOptions = await prisma.$queryRaw`
          SELECT * FROM "DedicatedServerStorageOption"
          WHERE "dedicatedServerId" = ${server.id}
        `;

        if (existingOptions && existingOptions.length > 0) {
          console.log(`Server ${server.name} already has ${existingOptions.length} storage options`);
          continue;
        }

        console.log(`Adding storage options to server: ${server.name} (${server.id})`);
        
        // Add 3 random storage options to each server
        const shuffled = [...allStorageOptions].sort(() => 0.5 - Math.random());
        const selectedOptions = shuffled.slice(0, Math.min(3, shuffled.length));
        
        for (const option of selectedOptions) {
          // Use raw query to insert storage options
          await prisma.$executeRaw`
            INSERT INTO "DedicatedServerStorageOption" (
              "id", "dedicatedServerId", "storageOptionId", "price", "isDefault", "createdAt", "updatedAt"
            ) VALUES (
              ${uuidv4()}, ${server.id}, ${option.id}, ${option.price}, false, NOW(), NOW()
            )
          `;
          
          console.log(`Added ${option.size}GB ${option.type} storage to server ${server.name}`);
        }
      } catch (error) {
        console.error(`Error adding storage options to server ${server.name}:`, error);
      }
    }

    console.log('Dedicated server storage options seeding completed successfully.');
  } catch (error) {
    console.error('Error seeding dedicated server storage options:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  }); 