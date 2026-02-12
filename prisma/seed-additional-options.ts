import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting additional options seeding...');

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
    // Use direct creation with type assertion
    try {
      await prisma.$executeRaw`
        INSERT INTO "AdditionalStorageOption" ("size", "type", "price", "serverType", "isActive", "createdAt", "updatedAt")
        VALUES (${option.size}, ${option.type}, ${option.price}, ${option.serverType}, ${option.isActive}, NOW(), NOW())
        ON CONFLICT DO NOTHING;
      `;
    } catch (err) {
      console.error(`Error inserting storage option: ${err}`);
    }
  }

  console.log('Seeding additional bandwidth options...');
  for (const option of bandwidthOptions) {
    try {
      await prisma.$executeRaw`
        INSERT INTO "AdditionalBandwidthOption" ("amount", "price", "serverType", "isActive", "createdAt", "updatedAt")
        VALUES (${option.amount}, ${option.price}, ${option.serverType}, ${option.isActive}, NOW(), NOW())
        ON CONFLICT DO NOTHING;
      `;
    } catch (err) {
      console.error(`Error inserting bandwidth option: ${err}`);
    }
  }

  console.log('Additional options seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 