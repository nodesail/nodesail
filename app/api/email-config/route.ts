import { NextRequest, NextResponse } from "next/server";
import emailService from '@/lib/email-service';

export async function GET(request: NextRequest) {
  try {
    // Only allow this in development mode for security
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json({
        message: 'This endpoint is only available in development mode'
      }, { status: 403 });
    }
    
    // Get provider-specific information
    const provider = process.env.SMTP_PROVIDER || 'custom';
    
    // Show configuration (mask sensitive data)
    const config = {
      provider,
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      requireTLS: process.env.SMTP_REQUIRE_TLS === 'true',
      user: process.env.SMTP_USER ? `${process.env.SMTP_USER.substring(0, 3)}***` : '(not set)',
      password: process.env.SMTP_PASSWORD ? '********' : '(not set)',
      from: process.env.SMTP_FROM,
      fromName: process.env.SMTP_FROM_NAME,
    };
    
    // Test connection
    console.log("Verifying email connection...");
    const connectionVerified = await emailService.verifyConnection();
    
    return NextResponse.json({
      success: true,
      config,
      connectionStatus: connectionVerified ? 'Connected' : 'Failed to connect',
      defaultSender: emailService.getDefaultSender(),
    });
  } catch (error) {
    console.error('Error getting email config:', error);
    return NextResponse.json({
      success: false,
      message: 'Error retrieving email configuration',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
} 