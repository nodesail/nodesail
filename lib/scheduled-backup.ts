import * as cron from 'node-cron';
import prisma from '@/lib/prisma';
import prismaUser from '@/lib/prisma-user';

let backupJob: cron.ScheduledTask | null = null;

export async function startScheduledBackup() {
  // Stop existing job if any
  if (backupJob) {
    backupJob.stop();
  }

  // Get backup schedule from settings
  const scheduleSettings = await prisma.siteSettings.findFirst({
    where: {
      key: 'backup_schedule',
      category: 'backup',
    },
  });

  const schedule = scheduleSettings?.value as any;
  
  if (!schedule?.enabled) {
    console.log('Scheduled backup is disabled');
    return;
  }

  // Default: Daily at 2:00 AM
  const cronExpression = schedule?.cron || '0 2 * * *';

  console.log(`[BACKUP SCHEDULE] Starting scheduled backup with cron: ${cronExpression}`);
  console.log(`[BACKUP SCHEDULE] Full schedule object:`, JSON.stringify(schedule, null, 2));

  backupJob = cron.schedule(cronExpression, async () => {
    console.log('Running scheduled backup...');
    
    try {
      await performScheduledBackup();
      console.log('Scheduled backup completed successfully');
    } catch (error) {
      console.error('Scheduled backup failed:', error);
    }
  });

  backupJob.start();
  console.log('Scheduled backup service started');
}

export function stopScheduledBackup() {
  if (backupJob) {
    backupJob.stop();
    backupJob = null;
    console.log('Scheduled backup service stopped');
  }
}

async function performScheduledBackup() {
  // This will trigger the Google Drive backup
  const response = await fetch(`${process.env.NEXTAUTH_URL}/api/backup/google-drive/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-api-key': process.env.INTERNAL_API_KEY || '',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(`Backup failed: ${response.status} - ${errorData.error || response.statusText}`);
  }

  return await response.json();
}

// Export function to update schedule
export async function updateBackupSchedule(enabled: boolean, cron?: string) {
  const cronValue = cron || '0 2 * * *';
  
  console.log(`[BACKUP SCHEDULE] Updating schedule - enabled: ${enabled}, cron: ${cronValue}`);
  
  await prisma.siteSettings.upsert({
    where: {
      key_category: {
        key: 'backup_schedule',
        category: 'backup',
      },
    },
    update: {
      value: {
        enabled,
        cron: cronValue,
        updatedAt: new Date().toISOString(),
      },
    },
    create: {
      key: 'backup_schedule',
      category: 'backup',
      value: {
        enabled,
        cron: cronValue,
        createdAt: new Date().toISOString(),
      },
    },
  });

  // Restart the backup service with new schedule
  if (enabled) {
    await startScheduledBackup();
  } else {
    stopScheduledBackup();
  }
}
