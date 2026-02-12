// @ts-check
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedServiceTypes() {
  console.log('Starting to seed service types...');
  
  // Create service types
  const serviceTypes = [
    {
      name: 'Web Hosting',
      description: 'Hosting for websites and web applications',
      icon: 'WebIcon',
      plans: ['Basic', 'Standard', 'Premium'],
    },
    {
      name: 'Container',
      description: 'Deploy containerized applications',
      icon: 'ServerIcon',
      plans: ['Basic', 'Standard', 'Premium'],
    },
    {
      name: 'Database',
      description: 'Managed database services',
      icon: 'DatabaseIcon',
      plans: ['Basic', 'Standard', 'Premium'],
    },
    {
      name: 'Kubernetes',
      description: 'Managed Kubernetes clusters',
      icon: 'ServerIcon',
      plans: ['Basic', 'Standard', 'Premium'],
    },
    {
      name: 'Docker',
      description: 'Docker container hosting',
      icon: 'ServerIcon',
      plans: ['Basic', 'Standard', 'Premium'],
    },
  ];
  
  for (const serviceType of serviceTypes) {
    // First check if service type exists by name
    const existing = await prisma.serviceType.findFirst({
      where: { name: serviceType.name }
    });
    
    if (existing) {
      console.log(`Service type already exists: ${existing.name}`);
    } else {
      // Create new service type
      const created = await prisma.serviceType.create({
        data: serviceType
      });
      console.log(`Created service type: ${created.name}`);
    }
  }
}

async function seedPricingData() {
  try {
    // Clear existing data
    console.log('Clearing existing pricing data...');
    await prisma.pricingPlan.deleteMany({});
    await prisma.oSVersion.deleteMany({});
    await prisma.application.deleteMany({});
    await prisma.controlPanel.deleteMany({});
    await prisma.operatingSystem.deleteMany({});
    // Note: Server configurations should be managed through admin panel, not hardcoded here
    // await prisma.serverConfiguration.deleteMany({});
  
    // NOTE: Virtual server configurations are now managed through the admin panel
    // No hardcoded virtual server configurations will be created
    // This ensures the pricing calculator shows proper skeleton loading when no data is available
    // and prevents the return of hardcoded static data
    console.log('✅ Skipping virtual server configuration creation - managed through admin panel');
  
    // Create operating systems with versions
    console.log('Creating operating systems...');
    const ubuntu = await prisma.operatingSystem.create({
      data: {
        name: 'Ubuntu',
        description: 'Popular Linux distribution',
        logo: '/images/tools/ubuntu-icon.svg',
        price: 0,
        isActive: true,
        versions: {
          create: [
            { version: '22.04 LTS', isActive: true },
            { version: '20.04 LTS', isActive: true },
          ],
        },
      },
    });
  
    const centos = await prisma.operatingSystem.create({
      data: {
        name: 'CentOS',
        description: 'Enterprise-class Linux distribution',
        logo: '/images/tools/centos-icon.svg',
        price: 0,
        isActive: true,
        versions: {
          create: [
            { version: '9 Stream', isActive: true },
            { version: '8 Stream', isActive: true },
          ],
        },
      },
    });
  
    const windows = await prisma.operatingSystem.create({
      data: {
        name: 'Windows Server',
        description: 'Microsoft server operating system',
        logo: '/images/tools/windows-icon.svg',
        price: 10,
        isActive: true,
        versions: {
          create: [
            { version: '2022', isActive: true },
            { version: '2019', isActive: true },
          ],
        },
      },
    });
  
    // Create control panels
    console.log('Creating control panels...');
    const noPanel = await prisma.controlPanel.create({
      data: {
        name: 'None',
        description: 'No control panel',
        price: 0,
        isActive: true,
      },
    });
  
    const cpanel = await prisma.controlPanel.create({
      data: {
        name: 'cPanel',
        description: 'Web hosting control panel',
        logo: '/images/cpanel.svg',
        price: 15,
        isActive: true,
      },
    });
  
    const plesk = await prisma.controlPanel.create({
      data: {
        name: 'Plesk',
        description: 'Website & server management',
        logo: '/images/plesk.svg',
        price: 12,
        isActive: true,
      },
    });
  
    // Create applications
    console.log('Creating applications...');
    const wordpress = await prisma.application.create({
      data: {
        name: 'WordPress',
        category: 'CMS',
        description: 'Popular content management system',
        logo: '/images/wordpress.svg',
        icon: 'Globe',
        price: 0,
        isActive: true,
      },
    });
  
    const mysql = await prisma.application.create({
      data: {
        name: 'MySQL',
        category: 'Database',
        description: 'Popular open-source database',
        logo: '/images/mysql.svg',
        icon: 'Database',
        price: 0,
        isActive: true,
      },
    });
  
    const docker = await prisma.application.create({
      data: {
        name: 'Docker',
        category: 'Container',
        description: 'Containerization platform',
        logo: '/images/docker.svg',
        icon: 'Box',
        price: 5,
        isActive: true,
      },
    });
  
    const nodejs = await prisma.application.create({
      data: {
        name: 'Node.js',
        category: 'Development',
        description: 'JavaScript runtime environment',
        logo: '/images/nodejs.svg',
        icon: 'Code',
        price: 0,
        isActive: true,
      },
    });
  
    console.log('Database seeded successfully with pricing data');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

async function seedAdditionalPricingData() {
  console.log('Seeding additional pricing data...');

  // Seed Bare Metal Servers
  console.log('Seeding bare metal server configurations...');
  const bareMetalServers = [
    { 
      name: 'AMD Ryzen 12', 
      description: '12 × 3.70 GHz', 
      cpuModel: 'AMD Ryzen 9 7900',
      cpu: 12, 
      ramType: 'REG ECC',
      ram: 32, 
      maxRam: 128,
      baseRam: 32,
      storage: 512, 
      bandwidth: 32, 
      maxBandwidth: 324,
      port: '1 Gbps',
      price: 134.00, 
      gpu: 'none',
      supportedGPUs: ['none', 'rtx4060', 'rtx4070'],
      supportedRAM: [32, 64, 128],
      isActive: true,
    },
    { 
      name: 'AMD Genoa 24', 
      description: '24 × 2.50 GHz (3.70 max)', 
      cpuModel: 'AMD EPYC 9224',
      cpu: 24, 
      ramType: 'REG ECC',
      ram: 128, 
      maxRam: 768,
      baseRam: 128,
      storage: 1024, 
      bandwidth: 32, 
      maxBandwidth: 324,
      port: '10 Gbps',
      price: 239.00, 
      gpu: 'none',
      supportedGPUs: ['none', 'rtx4070', 'rtx4080', 'rtx4090'],
      supportedRAM: [128, 256, 512, 768],
      isActive: true,
    },
  ];

  for (const server of bareMetalServers) {
    // Check if a server with this name exists
    const existingServer = await prisma.bareMetalServerConfiguration.findFirst({
      where: { name: server.name }
    });
    
    if (existingServer) {
      // Update existing server
      await prisma.bareMetalServerConfiguration.update({
        where: { id: existingServer.id },
        data: server
      });
      console.log(`Updated bare metal server: ${server.name}`);
    } else {
      // Create new server
      await prisma.bareMetalServerConfiguration.create({
        data: server
      });
      console.log(`Created bare metal server: ${server.name}`);
    }
  }

  // Seed Storage Servers
  console.log('Seeding storage server configurations...');
  const storageServers = [
    { 
      name: 'Enterprise SSD', 
      description: 'High-performance storage array with SSD drives', 
      storageType: 'ssd', 
      capacityTB: 4, 
      maxCapacityTB: 24,
      raid: 'raid5',
      iops: 30000,
      throughput: 400,
      bandwidth: 20,
      redundancy: true,
      backupIncluded: false,
      price: 119.99,
      pricePerAdditionalTB: 29.99,
      isActive: true
    },
    { 
      name: 'NVMe Ultra', 
      description: 'Ultra-fast NVMe storage for critical applications', 
      storageType: 'nvme', 
      capacityTB: 2, 
      maxCapacityTB: 16,
      raid: 'raid10',
      iops: 120000,
      throughput: 3200,
      bandwidth: 20,
      redundancy: true,
      backupIncluded: true,
      price: 189.99,
      pricePerAdditionalTB: 79.99,
      isActive: true
    },
    { 
      name: 'Archive Storage', 
      description: 'Cost-effective HDD storage for archives and backups', 
      storageType: 'hdd', 
      capacityTB: 16, 
      maxCapacityTB: 96,
      raid: 'raid6',
      iops: 5000,
      throughput: 200,
      bandwidth: 10,
      redundancy: true,
      backupIncluded: false,
      price: 89.99,
      pricePerAdditionalTB: 9.99,
      isActive: true
    },
  ];

  for (const server of storageServers) {
    // Check if a server with this name exists
    const existingServer = await prisma.storageServerConfiguration.findFirst({
      where: { name: server.name }
    });
    
    if (existingServer) {
      // Update existing server
      await prisma.storageServerConfiguration.update({
        where: { id: existingServer.id },
        data: server
      });
      console.log(`Updated storage server: ${server.name}`);
    } else {
      // Create new server
      await prisma.storageServerConfiguration.create({
        data: server
      });
      console.log(`Created storage server: ${server.name}`);
    }
  }

  // Seed Object Storage Plans
  console.log('Seeding object storage plans...');
  const objectStoragePlans = [
    { 
      name: 'Basic Object Storage', 
      description: 'Ideal for small web projects, backups and content storage', 
      tier: 'standard',
      storageGB: 500, // Required field
      baseStorageGB: 500,
      includedBandwidthGB: 500,
      egress: 0.09,
      ingress: 0,
      apiBatchOperations: 0.005,
      apiReadOperations: 0.004,
      apiWriteOperations: 0.005,
      price: 9.99, // Required field
      basePrice: 9.99,
      isActive: true
    },
    { 
      name: 'Business Object Storage', 
      description: 'For growing businesses with moderate storage needs', 
      tier: 'standard',
      storageGB: 2000, // Required field
      baseStorageGB: 2000,
      includedBandwidthGB: 2000,
      egress: 0.08,
      ingress: 0,
      apiBatchOperations: 0.004,
      apiReadOperations: 0.003,
      apiWriteOperations: 0.004,
      price: 29.99, // Required field
      basePrice: 29.99,
      isActive: true
    },
    { 
      name: 'Archive Storage', 
      description: 'Lowest cost long-term data storage for backups and archives', 
      tier: 'archive',
      storageGB: 5000, // Required field
      baseStorageGB: 5000,
      includedBandwidthGB: 100,
      egress: 0.12,
      ingress: 0,
      apiBatchOperations: 0.01,
      apiReadOperations: 0.01,
      apiWriteOperations: 0.01,
      price: 19.99, // Required field
      basePrice: 19.99,
      isActive: true
    },
  ];

  for (const plan of objectStoragePlans) {
    // Check if a plan with this name exists
    const existingPlan = await prisma.objectStoragePlan.findFirst({
      where: { name: plan.name }
    });
    
    if (existingPlan) {
      // Update existing plan
      await prisma.objectStoragePlan.update({
        where: { id: existingPlan.id },
        data: plan
      });
      console.log(`Updated object storage plan: ${plan.name}`);
    } else {
      // Create new plan
      await prisma.objectStoragePlan.create({
        data: plan
      });
      console.log(`Created object storage plan: ${plan.name}`);
    }
  }

  console.log('Additional pricing data seeded successfully!');
}

async function seedDedicatedServers() {
  console.log('Seeding dedicated server configurations...');
  const dedicatedServerConfigs = [
    { 
      name: 'Starter', 
      description: 'AMD EPYC 7282 2.8 GHz',
      cpu: 3, 
      cpuModel: 'AMD EPYC 7282 2.8 GHz',
      ram: 16, 
      ramType: 'DDR4',
      maxRam: 64,
      baseRam: 16,
      storage: 1000, 
      bandwidth: 32,
      maxBandwidth: 100, 
      port: '1 Gbps',
      price: 59.99, 
      isActive: true,
      dataTransferNote: 'Unlimited Available'
    },
    { 
      name: 'Basic', 
      description: 'AMD EPYC 7282 2.8 GHz',
      cpu: 4,
      cpuModel: 'AMD EPYC 7282 2.8 GHz',
      ram: 32,
      ramType: 'DDR4',
      maxRam: 128,
      baseRam: 32, 
      storage: 1500, 
      bandwidth: 32,
      maxBandwidth: 100, 
      port: '1 Gbps',
      price: 79.99, 
      isActive: true,
      dataTransferNote: 'Unlimited Available'
    },
    { 
      name: 'Professional', 
      description: 'AMD EPYC 7282 2.8 GHz',
      cpu: 6,
      cpuModel: 'AMD EPYC 7282 2.8 GHz',
      ram: 64,
      ramType: 'DDR4',
      maxRam: 256,
      baseRam: 64, 
      storage: 2000, 
      bandwidth: 32,
      maxBandwidth: 100, 
      port: '1 Gbps',
      price: 129.99, 
      isActive: true,
      dataTransferNote: 'Unlimited Available'
    },
  ];

  for (const config of dedicatedServerConfigs) {
    // Check if a server with this name exists
    const existingServer = await prisma.dedicatedServerConfiguration.findFirst({
      where: { name: config.name }
    });
    
    if (existingServer) {
      // Update existing server
      await prisma.dedicatedServerConfiguration.update({
        where: { id: existingServer.id },
        data: config
      });
      console.log(`Updated dedicated server: ${config.name}`);
    } else {
      // Create new server
      await prisma.dedicatedServerConfiguration.create({
        data: config
      });
      console.log(`Created dedicated server: ${config.name}`);
    }
  }
}

async function main() {
  await seedServiceTypes();
  await seedPricingData();
  await seedAdditionalPricingData();
  await seedDedicatedServers();
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 