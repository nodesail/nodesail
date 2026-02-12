import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import prismaUser from '@/lib/prisma-user';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith('.json')) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JSON files are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 50MB.' },
        { status: 400 }
      );
    }

    // Read and parse file content
    const fileContent = await file.text();
    let backupData;

    try {
      backupData = JSON.parse(fileContent);
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON file format' },
        { status: 400 }
      );
    }

    // Validate backup structure
    if (!backupData.version || !backupData.timestamp || !backupData.databases) {
      return NextResponse.json(
        { error: 'Invalid backup file structure. Missing required fields.' },
        { status: 400 }
      );
    }

    console.log(`[RESTORE] Starting restore from backup version ${backupData.version}`);
    console.log(`[RESTORE] Backup timestamp: ${backupData.timestamp}`);

    let totalRecordsRestored = 0;

    // Restore Business Database (user data only)
    if (backupData.databases.business) {
      const businessData = backupData.databases.business;
      console.log('[RESTORE] Restoring business database (user data only)...');

      // Delete only user-created data
      await prisma.tierRequest.deleteMany({});
      await prisma.pricingPlan.deleteMany({});
      await prisma.service.deleteMany({});
      // Don't delete siteSettings to preserve Google Drive tokens and other settings

      console.log('[RESTORE] Existing user business data cleared');

      // Restore user data
      if (businessData.services?.length) {
        console.log(`[RESTORE] Restoring ${businessData.services.length} services...`);
        await prisma.service.createMany({ data: businessData.services, skipDuplicates: true });
        totalRecordsRestored += businessData.services.length;
      }
      
      if (businessData.pricingPlans?.length) {
        console.log(`[RESTORE] Restoring ${businessData.pricingPlans.length} pricing plans...`);
        await prisma.pricingPlan.createMany({ data: businessData.pricingPlans, skipDuplicates: true });
        totalRecordsRestored += businessData.pricingPlans.length;
      }
      
      if (businessData.tierRequests?.length) {
        console.log(`[RESTORE] Restoring ${businessData.tierRequests.length} tier requests...`);
        await prisma.tierRequest.createMany({ data: businessData.tierRequests, skipDuplicates: true });
        totalRecordsRestored += businessData.tierRequests.length;
      }

      console.log('[RESTORE] ✅ Business database restored');
    }

    // Restore User Database
    if (backupData.databases.users) {
      const userData = backupData.databases.users;
      console.log('[RESTORE] Restoring user database...');
      console.log(`[RESTORE] Backup contains ${userData.users?.length || 0} users`);

      // Delete existing data (in reverse order of dependencies)
      const deletedSessions = await prismaUser.session.deleteMany({});
      const deletedAccounts = await prismaUser.account.deleteMany({});
      const deletedTokens = await prismaUser.verificationToken.deleteMany({});
      const deletedDomains = await prismaUser.domainRequest.deleteMany({});
      const deletedUsers = await prismaUser.user.deleteMany({});

      console.log(`[RESTORE] Deleted: ${deletedUsers.count} users, ${deletedAccounts.count} accounts, ${deletedSessions.count} sessions`);

      // Restore data (in order of dependencies)
      // 1. Users first (no dependencies)
      if (userData.users?.length) {
        console.log(`[RESTORE] Restoring ${userData.users.length} users...`);
        await prismaUser.user.createMany({ data: userData.users, skipDuplicates: true });
        totalRecordsRestored += userData.users.length;
        console.log(`[RESTORE] ✅ ${userData.users.length} users restored`);
      } else {
        console.log('[RESTORE] ⚠️ No users found in backup');
      }
      
      // 2. Accounts (depend on users)
      if (userData.accounts?.length) {
        console.log(`[RESTORE] Restoring ${userData.accounts.length} accounts...`);
        await prismaUser.account.createMany({ data: userData.accounts, skipDuplicates: true });
        totalRecordsRestored += userData.accounts.length;
      }
      
      // 3. Sessions (depend on users)
      if (userData.sessions?.length) {
        console.log(`[RESTORE] Restoring ${userData.sessions.length} sessions...`);
        await prismaUser.session.createMany({ data: userData.sessions, skipDuplicates: true });
        totalRecordsRestored += userData.sessions.length;
      }
      
      // 4. Verification tokens (no dependencies)
      if (userData.verificationTokens?.length) {
        console.log(`[RESTORE] Restoring ${userData.verificationTokens.length} verification tokens...`);
        await prismaUser.verificationToken.createMany({ data: userData.verificationTokens, skipDuplicates: true });
        totalRecordsRestored += userData.verificationTokens.length;
      }
      
      // 5. Domain requests (depend on users)
      if (userData.domainRequests?.length) {
        console.log(`[RESTORE] Restoring ${userData.domainRequests.length} domain requests...`);
        await prismaUser.domainRequest.createMany({ data: userData.domainRequests, skipDuplicates: true });
        totalRecordsRestored += userData.domainRequests.length;
      }

      console.log('[RESTORE] ✅ User database restored successfully');
    } else {
      console.log('[RESTORE] ⚠️ No user database found in backup');
    }

    console.log(`[RESTORE] Restore completed successfully. Total records: ${totalRecordsRestored}`);

    return NextResponse.json({
      success: true,
      message: 'Backup restored successfully',
      recordsRestored: totalRecordsRestored,
      backupVersion: backupData.version,
      backupTimestamp: backupData.timestamp,
    });
  } catch (error) {
    console.error('Error restoring backup:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to restore backup' },
      { status: 500 }
    );
  }
}
