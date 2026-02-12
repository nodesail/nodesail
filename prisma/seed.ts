import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execPromise = promisify(exec);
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
    const existing = await (prisma as any).customStorageSize.findFirst({
      where: { sizeGB: sizeData.sizeGB }
    });

    if (existing) {
      console.log(`Custom storage size ${sizeData.sizeGB}GB already exists, updating...`);
      await (prisma as any).customStorageSize.update({
        where: { id: existing.id },
        data: { price: sizeData.price }
      });
    } else {
      console.log(`Creating custom storage size ${sizeData.sizeGB}GB...`);
      await (prisma as any).customStorageSize.create({
        data: sizeData
      });
    }
  }

  console.log('Custom storage sizes seeded');
}

async function main() {
  console.log('Starting database seeding...');

  // Run migrations first
  try {
    console.log('Processing migrations...');
    
    // Apply the object storage plan migration
    await execPromise(`npx prisma db execute --file ${path.join(__dirname, 'migrations', 'object_storage_plans', 'migration.sql')} --schema ${path.join(__dirname, 'schema.prisma')}`);
    console.log('Migrations applied successfully');
  } catch (error) {
    console.error('Migration error:', error);
    // Continue with seeding even if migration fails
  }

  // Run the seed scripts
  try {
    console.log('Running seed scripts...');
    
    // Import and run the object storage plans seed
    await import('./seed/object-storage-plans');
    
    // Add this line where appropriate
    await seedCustomStorageSizes();
    
    console.log('All seed scripts completed successfully!');
  } catch (error) {
    console.error('Error running seed scripts:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 