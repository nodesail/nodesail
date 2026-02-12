import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(request: NextRequest) {
  try {
    // Check for admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';
    const includeServices = searchParams.get('includeServices') === 'true';

    // Fetch users with optional services
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        services: includeServices ? {
          select: {
            id: true,
            name: true,
            status: true,
            plan: true,
            icon: true,
            resource: true,
            createdAt: true,
            expiresAt: true,
            serviceType: {
              select: {
                name: true,
                description: true,
                icon: true
              }
            }
          }
        } : false
      },
      orderBy: {
        email: 'asc'
      }
    });

    const exportData = {
      exportedAt: new Date().toISOString(),
      totalUsers: users.length,
      includeServices,
      users: users.map(user => ({
        ...user,
        emailVerified: user.emailVerified?.toISOString() || null,
        services: includeServices ? (user.services as any)?.map((service: any) => ({
          ...service,
          createdAt: service.createdAt.toISOString(),
          expiresAt: service.expiresAt.toISOString()
        })) : undefined
      }))
    };

    if (format === 'csv') {
      // Generate CSV format
      const csvHeaders = ['ID', 'Name', 'Email', 'Role', 'Email Verified'];
      if (includeServices) {
        csvHeaders.push('Services Count', 'Active Services');
      }

      const csvRows = users.map(user => {
        const row = [
          user.id,
          user.name || '',
          user.email || '',
          user.role || 'user',
          user.emailVerified ? 'Yes' : 'No'
        ];

        if (includeServices) {
          const services = (user.services as any) || [];
          row.push(
            services.length.toString(),
            services.filter((s: any) => s.status === 'active').length.toString()
          );
        }

        return row;
      });

      const csvContent = [csvHeaders, ...csvRows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="users-export-${new Date().toISOString().split('T')[0]}.csv"`
        }
      });
    }

    // Return JSON format
    return NextResponse.json(exportData, {
      headers: {
        'Content-Disposition': `attachment; filename="users-export-${new Date().toISOString().split('T')[0]}.json"`
      }
    });

  } catch (error) {
    console.error("Error exporting users:", error);
    return NextResponse.json(
      { error: "Error exporting users" },
      { status: 500 }
    );
  }
}