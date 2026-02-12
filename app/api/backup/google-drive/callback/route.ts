import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { google } from 'googleapis';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(new URL('/dashboard?error=no_code', request.url));
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.BACKUP_REDIRECT_URI || `${process.env.NEXTAUTH_URL}/api/backup/google-drive/callback`
    );

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Get user email
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    // Store tokens in database
    await prisma.siteSettings.upsert({
      where: {
        key_category: {
          key: 'google_drive_tokens',
          category: 'backup',
        },
      },
      update: {
        value: {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          expiry_date: tokens.expiry_date,
          email: userInfo.data.email,
        },
      },
      create: {
        key: 'google_drive_tokens',
        category: 'backup',
        value: {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          expiry_date: tokens.expiry_date,
          email: userInfo.data.email,
        },
      },
    });

    return NextResponse.redirect(new URL('/dashboard?google_drive=connected', request.url));
  } catch (error) {
    console.error('Error in Google Drive callback:', error);
    return NextResponse.redirect(new URL('/dashboard?error=auth_failed', request.url));
  }
}
