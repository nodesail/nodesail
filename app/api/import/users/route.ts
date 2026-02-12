import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth/auth-options";

interface ImportUser {
  name: string;
  email: string;
  role?: string;
  password?: string;
  emailVerified?: string | null; // ISO string or null
  services?: ImportService[];
}

interface ImportService {
  name: string;
  status?: string;
  plan?: string;
  icon?: string;
  resource?: any;
  serviceTypeName?: string;
  expiresAt?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check for admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const mode = formData.get('mode') as string || 'create'; // 'create', 'update', or 'upsert'

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const fileContent = await file.text();
    let importData: { users: ImportUser[] };

    try {
      importData = JSON.parse(fileContent);
    } catch (parseError) {
      return NextResponse.json({ 
        error: "Invalid JSON format" 
      }, { status: 400 });
    }

    if (!importData.users || !Array.isArray(importData.users)) {
      return NextResponse.json({ 
        error: "Invalid data structure. Expected { users: [...] }" 
      }, { status: 400 });
    }

    const results = {
      total: importData.users.length,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[],
      details: [] as any[]
    };

    // Get all service types for mapping
    const serviceTypes = await prisma.serviceType.findMany();
    const serviceTypeMap = new Map(serviceTypes.map(st => [st.name.toLowerCase(), st.id]));

    for (const [index, userData] of importData.users.entries()) {
      try {
        // Validate required fields
        if (!userData.email) {
          results.errors.push(`Row ${index + 1}: Email is required`);
          results.skipped++;
          continue;
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
          where: { email: userData.email }
        });

        let user;
        let userAction = 'skipped';

        if (existingUser) {
          if (mode === 'create') {
            results.errors.push(`Row ${index + 1}: User ${userData.email} already exists`);
            results.skipped++;
            continue;
          } else if (mode === 'update' || mode === 'upsert') {
            // Update existing user
            const updateData: any = {};
            if (userData.name) updateData.name = userData.name;
            if (userData.role) updateData.role = userData.role;
            
            // Handle emailVerified field - preserve verification status from backup
            if (userData.emailVerified !== undefined) {
              updateData.emailVerified = userData.emailVerified ? new Date(userData.emailVerified) : null;
            }
            
            if (userData.password) {
              const hashedPassword = await bcrypt.hash(userData.password, 10);
              await prisma.$executeRaw`UPDATE "User" SET password = ${hashedPassword} WHERE id = ${existingUser.id}`;
            }

            user = await prisma.user.update({
              where: { id: existingUser.id },
              data: updateData
            });

            results.updated++;
            userAction = 'updated';
          }
        } else {
          if (mode === 'update') {
            results.errors.push(`Row ${index + 1}: User ${userData.email} not found for update`);
            results.skipped++;
            continue;
          }

          // Create new user
          const hashedPassword = userData.password 
            ? await bcrypt.hash(userData.password, 10)
            : await bcrypt.hash('defaultPassword123', 10);

          const createData: any = {
            name: userData.name,
            email: userData.email,
            role: userData.role || 'user'
          };

          // Handle emailVerified field for new users - preserve verification status from backup
          if (userData.emailVerified !== undefined) {
            createData.emailVerified = userData.emailVerified ? new Date(userData.emailVerified) : null;
          }

          user = await prisma.user.create({
            data: createData
          });

          // Set password separately
          await prisma.$executeRaw`UPDATE "User" SET password = ${hashedPassword} WHERE id = ${user.id}`;

          results.created++;
          userAction = 'created';
        }

        // Handle services if provided
        const serviceResults = [];
        if (userData.services && Array.isArray(userData.services) && user) {
          for (const serviceData of userData.services) {
            try {
              // Find or create service type
              let serviceTypeId = serviceTypeMap.get(serviceData.serviceTypeName?.toLowerCase() || 'custom');
              
              if (!serviceTypeId) {
                // Create custom service type
                const customType = await prisma.serviceType.create({
                  data: {
                    name: serviceData.serviceTypeName || 'Custom',
                    description: `Imported service type: ${serviceData.serviceTypeName || 'Custom'}`,
                    icon: serviceData.icon || 'Globe',
                    plans: ['basic']
                  }
                });
                serviceTypeId = customType.id;
                serviceTypeMap.set((serviceData.serviceTypeName || 'custom').toLowerCase(), serviceTypeId);
              }

              // Create service
              const service = await prisma.service.create({
                data: {
                  name: serviceData.name,
                  status: serviceData.status || 'active',
                  plan: serviceData.plan || 'basic',
                  icon: serviceData.icon,
                  resource: serviceData.resource || {},
                  expiresAt: serviceData.expiresAt 
                    ? new Date(serviceData.expiresAt)
                    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                  userId: user.id,
                  serviceTypeId: serviceTypeId
                }
              });

              serviceResults.push({
                name: service.name,
                status: 'created'
              });
            } catch (serviceError) {
              serviceResults.push({
                name: serviceData.name,
                status: 'error',
                error: serviceError instanceof Error ? serviceError.message : 'Unknown error'
              });
            }
          }
        }

        results.details.push({
          email: userData.email,
          name: userData.name,
          action: userAction,
          services: serviceResults
        });

      } catch (userError) {
        results.errors.push(`Row ${index + 1}: ${userError instanceof Error ? userError.message : 'Unknown error'}`);
        results.skipped++;
      }
    }

    return NextResponse.json({
      success: true,
      results
    });

  } catch (error) {
    console.error("Error importing users:", error);
    return NextResponse.json(
      { error: "Error importing users" },
      { status: 500 }
    );
  }
}