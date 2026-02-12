const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedCustomStorageSizes() {
  console.log('Seeding custom storage sizes...');

  // Standard sizes as shown in the screenshot
  const customStorageSizes = [
    { sizeGB: 250, price: 4.99 },
    { sizeGB: 500, price: 9.99 },
    { sizeGB: 1000, price: 19.99 },
    { sizeGB: 2000, price: 39.99 },
    { sizeGB: 5000, price: 89.99 },
    { sizeGB: 6000, price: 99.99 },
    { sizeGB: 7000, price: 119.99 }
  ];

  // Create or update each size
  for (const sizeData of customStorageSizes) {
    try {
      const existing = await prisma.customStorageSize.findFirst({
        where: { sizeGB: sizeData.sizeGB }
      });

      if (existing) {
        console.log(`Custom storage size ${sizeData.sizeGB}GB already exists, updating...`);
        await prisma.customStorageSize.update({
          where: { id: existing.id },
          data: { price: sizeData.price }
        });
      } else {
        console.log(`Creating custom storage size ${sizeData.sizeGB}GB...`);
        await prisma.customStorageSize.create({
          data: sizeData
        });
      }
    } catch (error) {
      console.error(`Error processing size ${sizeData.sizeGB}GB:`, error);
    }
  }

  console.log('Custom storage sizes seeded successfully');
}

async function main() {
  try {
    await seedCustomStorageSizes();
  } catch (error) {
    console.error('Error seeding custom storage sizes:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 