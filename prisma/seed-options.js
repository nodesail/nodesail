const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting additional options seeding...');

  try {
    // Test database connection
    console.log('Testing database connection...');
    const testQuery = await prisma.$queryRaw`SELECT NOW()`;
    console.log('Database connection successful:', testQuery);

    // Seed additional storage options
    const storageOptions = [
      // Virtual servers
      { size: 100, type: 'SSD', price: 3.99, serverType: 'virtual', isActive: true },
      { size: 250, type: 'SSD', price: 8.99, serverType: 'virtual', isActive: true },
      { size: 100, type: 'NVMe', price: 5.99, serverType: 'virtual', isActive: true },
      
      // Dedicated servers
      { size: 500, type: 'SSD', price: 16.99, serverType: 'dedicated', isActive: true },
      { size: 250, type: 'NVMe', price: 12.99, serverType: 'dedicated', isActive: true },
      
      // Bare metal servers
      { size: 500, type: 'SSD', price: 14.99, serverType: 'bare-metal', isActive: true },
      { size: 500, type: 'NVMe', price: 19.99, serverType: 'bare-metal', isActive: true },
      
      // Storage servers
      { size: 1000, type: 'SSD', price: 29.99, serverType: 'storage', isActive: true },
      { size: 1000, type: 'NVMe', price: 39.99, serverType: 'storage', isActive: true },
    ];

    // Seed additional bandwidth options
    const bandwidthOptions = [
      // Virtual servers
      { amount: 5, price: 5.00, serverType: 'virtual', isActive: true },
      { amount: 10, price: 9.00, serverType: 'virtual', isActive: true },
      
      // Dedicated servers
      { amount: 20, price: 16.00, serverType: 'dedicated', isActive: true },
      { amount: 50, price: 35.00, serverType: 'dedicated', isActive: true },
      
      // Bare metal servers
      { amount: 20, price: 15.00, serverType: 'bare-metal', isActive: true },
      { amount: 50, price: 32.00, serverType: 'bare-metal', isActive: true },
      
      // Storage servers
      { amount: 10, price: 8.00, serverType: 'storage', isActive: true },
      { amount: 20, price: 14.00, serverType: 'storage', isActive: true },
    ];

    console.log('Seeding additional storage options...');
    for (const option of storageOptions) {
      try {
        // First check if a similar option already exists to avoid duplicates
        const existingCheck = await prisma.$queryRaw`
          SELECT COUNT(*) FROM "AdditionalStorageOption" 
          WHERE "size" = ${option.size} 
          AND "type" = ${option.type} 
          AND "serverType" = ${option.serverType}
        `;
        
        if (existingCheck[0].count === '0') {
          // Generate a random UUID for the ID
          const uuid = await prisma.$queryRaw`SELECT gen_random_uuid()`;
          const id = uuid[0].gen_random_uuid;
          
          await prisma.$executeRaw`
            INSERT INTO "AdditionalStorageOption" ("id", "size", "type", "price", "serverType", "isActive", "createdAt", "updatedAt")
            VALUES (${id}, ${option.size}, ${option.type}, ${option.price}, ${option.serverType}, ${option.isActive}, NOW(), NOW());
          `;
          console.log(`Added storage option: ${option.size}GB ${option.type} for ${option.serverType} servers`);
        } else {
          console.log(`Skipping storage option: ${option.size}GB ${option.type} for ${option.serverType} servers (already exists)`);
        }
      } catch (err) {
        console.error(`Error inserting storage option: ${err}`);
      }
    }

    console.log('Seeding additional bandwidth options...');
    for (const option of bandwidthOptions) {
      try {
        // First check if a similar option already exists to avoid duplicates
        const existingCheck = await prisma.$queryRaw`
          SELECT COUNT(*) FROM "AdditionalBandwidthOption" 
          WHERE "amount" = ${option.amount} 
          AND "serverType" = ${option.serverType}
        `;
        
        if (existingCheck[0].count === '0') {
          // Generate a random UUID for the ID
          const uuid = await prisma.$queryRaw`SELECT gen_random_uuid()`;
          const id = uuid[0].gen_random_uuid;
          
          await prisma.$executeRaw`
            INSERT INTO "AdditionalBandwidthOption" ("id", "amount", "price", "serverType", "isActive", "createdAt", "updatedAt")
            VALUES (${id}, ${option.amount}, ${option.price}, ${option.serverType}, ${option.isActive}, NOW(), NOW());
          `;
          console.log(`Added bandwidth option: ${option.amount}TB for ${option.serverType} servers`);
        } else {
          console.log(`Skipping bandwidth option: ${option.amount}TB for ${option.serverType} servers (already exists)`);
        }
      } catch (err) {
        console.error(`Error inserting bandwidth option: ${err}`);
      }
    }

    console.log('Additional options seeding completed!');
  } catch (err) {
    console.error('An error occurred during seeding:', err);
  }
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 