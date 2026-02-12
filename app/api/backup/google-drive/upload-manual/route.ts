import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { google } from 'googleapis';
import prisma from '@/lib/prisma';
import { Readable } from 'stream';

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

    // Get tokens from database
    const tokenRecord = await prisma.siteSettings.findFirst({
      where: {
        key: 'google_drive_tokens',
        category: 'backup',
      },
    });

    if (!tokenRecord) {
      return NextResponse.json(
        { error: 'Google Drive not connected' },
        { status: 400 }
      );
    }

    const tokens = tokenRecord.value as any;

    // Setup OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.BACKUP_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date,
    });

    // Check if token needs refresh
    const now = Date.now();
    if (tokens.expiry_date && tokens.expiry_date < now) {
      const { credentials } = await oauth2Client.refreshAccessToken();
      oauth2Client.setCredentials(credentials);

      // Update tokens in database
      await prisma.siteSettings.update({
        where: {
          key_category: {
            key: 'google_drive_tokens',
            category: 'backup',
          },
        },
        data: {
          value: {
            ...tokens,
            access_token: credentials.access_token,
            expiry_date: credentials.expiry_date,
          },
        },
      });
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

    // Read and validate file content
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

    // Upload to Google Drive
    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    // Check if nodesail folder exists
    const folderName = 'nodesail';
    const folderQuery = await drive.files.list({
      q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
    });

    let folderId: string;
    if (folderQuery.data.files && folderQuery.data.files.length > 0) {
      folderId = folderQuery.data.files[0].id!;
    } else {
      // Create nodesail folder if it doesn't exist
      const folderMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      };
      const folder = await drive.files.create({
        requestBody: folderMetadata,
        fields: 'id',
      });
      folderId = folder.data.id!;
    }

    // Generate filename with timestamp
    const originalName = file.name.replace('.json', '');
    const fileName = `${originalName}-uploaded-${Date.now()}.json`;
    
    const fileMetadata = {
      name: fileName,
      parents: [folderId],
    };

    const media = {
      mimeType: 'application/json',
      body: Readable.from([fileContent]),
    };

    const uploadedFile = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, name, webViewLink, size',
    });

    // Automatic cleanup: Keep only 50 most recent backups
    try {
      const MAX_BACKUPS = 50;
      
      // List all backup files in the folder
      const backupFiles = await drive.files.list({
        q: `'${folderId}' in parents and name contains 'backup-' and trashed=false`,
        fields: 'files(id, name, createdTime)',
        orderBy: 'createdTime desc',
        pageSize: 1000,
      });

      const files = backupFiles.data.files || [];
      
      if (files.length > MAX_BACKUPS) {
        const filesToDelete = files.slice(MAX_BACKUPS);
        console.log(`[BACKUP CLEANUP] Found ${files.length} backups, deleting ${filesToDelete.length} old backups...`);
        
        let deletedCount = 0;
        for (const oldFile of filesToDelete) {
          try {
            await drive.files.delete({ fileId: oldFile.id! });
            deletedCount++;
          } catch (deleteError) {
            console.error(`[BACKUP CLEANUP] Failed to delete ${oldFile.name}:`, deleteError);
          }
        }
        
        console.log(`[BACKUP CLEANUP] Successfully deleted ${deletedCount} old backups`);
      }
    } catch (cleanupError) {
      console.error('[BACKUP CLEANUP] Cleanup failed:', cleanupError);
      // Don't fail the upload if cleanup fails
    }

    return NextResponse.json({
      success: true,
      message: 'Backup file uploaded to Google Drive successfully',
      fileId: uploadedFile.data.id,
      fileName: uploadedFile.data.name,
      size: uploadedFile.data.size,
    });
  } catch (error) {
    console.error('Error uploading manual backup to Google Drive:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload backup file' },
      { status: 500 }
    );
  }
}
