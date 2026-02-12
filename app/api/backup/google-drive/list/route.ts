import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { google } from 'googleapis';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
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
      return NextResponse.json({ files: [] });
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

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    // Find nodesail folder
    const folderName = 'nodesail';
    const folderQuery = await drive.files.list({
      q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
    });

    if (!folderQuery.data.files || folderQuery.data.files.length === 0) {
      // Return empty array if folder doesn't exist yet
      return NextResponse.json({ files: [] });
    }

    const folderId = folderQuery.data.files[0].id!;

    // List backup files
    const filesQuery = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      fields: 'files(id, name, size, createdTime, webViewLink)',
      orderBy: 'createdTime desc',
      pageSize: 50,
    });

    const files = (filesQuery.data.files || []).map((file) => ({
      id: file.id!,
      name: file.name!,
      size: file.size ? `${(parseInt(file.size) / 1024).toFixed(2)} KB` : 'Unknown',
      created: file.createdTime ? new Date(file.createdTime).toLocaleString() : 'Unknown',
      webViewLink: file.webViewLink,
    }));

    return NextResponse.json({ files });
  } catch (error: any) {
    console.error('Error listing backup files:', error);
    
    // Handle specific Google Drive API errors
    if (error.code === 403) {
      if (error.message?.includes('insufficient authentication scopes')) {
        return NextResponse.json(
          { 
            error: 'Google Drive permissions expired. Please disconnect and reconnect to grant access again.',
            errorType: 'INSUFFICIENT_SCOPES',
            needsReauth: true 
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { 
          error: 'Access denied. Please check your Google Drive permissions.',
          errorType: 'ACCESS_DENIED'
        },
        { status: 403 }
      );
    }
    
    if (error.code === 401) {
      return NextResponse.json(
        { 
          error: 'Google Drive authentication expired. Please reconnect your account.',
          errorType: 'AUTH_EXPIRED',
          needsReauth: true 
        },
        { status: 401 }
      );
    }
    
    if (error.code === 404) {
      return NextResponse.json(
        { 
          error: 'Backup folder not found. It will be created on first backup.',
          errorType: 'FOLDER_NOT_FOUND',
          files: []
        },
        { status: 200 }
      );
    }
    
    if (error.code === 429) {
      return NextResponse.json(
        { 
          error: 'Google Drive API rate limit exceeded. Please try again in a few minutes.',
          errorType: 'RATE_LIMIT'
        },
        { status: 429 }
      );
    }
    
    if (error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      return NextResponse.json(
        { 
          error: 'Network error. Please check your internet connection.',
          errorType: 'NETWORK_ERROR'
        },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to list backup files. Please try again.',
        errorType: 'UNKNOWN_ERROR'
      },
      { status: 500 }
    );
  }
}
