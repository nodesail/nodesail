import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding object storage plans...');

  // Clear existing object storage plans
  await prisma.objectStoragePlan.deleteMany({});

  // Define the object storage plans based on the screenshot
  const objectStoragePlans = [
    {
      name: 'Mini Storage',
      description: 'Affordable object storage for small projects',
      tier: 'starter',
      storageGB: 250,
      baseStorageGB: 250,
      capacityType: 'GB',
      price: 2.99,
      includedBandwidthGB: 1000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      basePrice: 2.99,
      isActive: true,
      isCustom: false
    },
    {
      name: 'Basic Storage',
      description: 'Standard object storage for personal use',
      tier: 'basic',
      storageGB: 500,
      baseStorageGB: 500,
      capacityType: 'GB',
      price: 5.98,
      basePrice: 5.98,
      includedBandwidthGB: 2000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      isActive: true,
      isCustom: false
    },
    {
      name: 'Standard Storage',
      description: 'Best value for small businesses',
      tier: 'standard',
      storageGB: 1000,
      baseStorageGB: 1000,
      capacityType: 'TB',
      price: 11.96,
      basePrice: 11.96,
      includedBandwidthGB: 4000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      isActive: true,
      isCustom: false
    },
    {
      name: 'Premium Storage',
      description: 'Expanded storage for growing applications',
      tier: 'premium',
      storageGB: 2000,
      baseStorageGB: 2000,
      capacityType: 'TB',
      price: 23.92,
      basePrice: 23.92,
      includedBandwidthGB: 8000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      isActive: true,
      isCustom: false
    },
    {
      name: 'Enterprise Storage',
      description: 'High-capacity storage for business needs',
      tier: 'enterprise',
      storageGB: 5000,
      baseStorageGB: 5000,
      capacityType: 'TB',
      price: 59.80,
      basePrice: 59.80,
      includedBandwidthGB: 20000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      isActive: true,
      isCustom: false
    },
    {
      name: 'Ultimate Storage',
      description: 'Maximum capacity for demanding applications',
      tier: 'ultimate',
      storageGB: 10000,
      baseStorageGB: 10000,
      capacityType: 'TB',
      price: 119.60,
      basePrice: 119.60,
      includedBandwidthGB: 40000,
      egress: 0.01,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      isActive: true,
      isCustom: false
    }
  ];

  // Create the plans in the database
  for (const plan of objectStoragePlans) {
    await prisma.objectStoragePlan.create({
      data: plan
    });
  }

  console.log('Object storage plans seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding object storage plans:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 