import prisma from './prisma';
import { userDb } from './user-db';
import emailService from './email-service';

/**
 * Get the logo URL for emails with fallbacks for compatibility
 * Uses the blue Nodesail logo for email headers
 */
export function getEmailLogoUrl(baseUrl: string) {
  // For email templates, use a reliable image hosting service
  // Gmail and other email clients have issues with custom domain images
  
  // Blue Nodesail logo hosted on Cloudinary for email compatibility
  // Set EMAIL_LOGO_URL in .env and .env.production
  const emailLogoUrl = process.env.EMAIL_LOGO_URL || '';

  return emailLogoUrl;
}

/**
 * Generate a verification token for email verification
 * Includes rate limiting - prevents generating new tokens within 60 seconds
 */
export async function generateVerificationToken(
  email: string,
  metadata?: Record<string, any>
) {
  try {
    console.log(`Generating verification token for ${email}`);
    
    // Create expiry date (24 hours from now)
    const expires = new Date();
    expires.setHours(expires.getHours() + 24);

    // Generate a random 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Check if there's an existing token
    const existingToken = await userDb.verificationToken.findFirst({
      where: { identifier: email },
    }) as any;  // Use type assertion to avoid TypeScript errors

    // Implement rate limiting - 60 second cooldown
    if (existingToken) {
      const now = new Date();
      const tokenCreationTime = new Date();
      // Since we don't have createdAt in the schema, we can estimate from expires
      // Assuming the token was created 24 hours before expiry
      tokenCreationTime.setTime(existingToken.expires.getTime() - 24 * 60 * 60 * 1000);
      
      const diffInSeconds = Math.floor((now.getTime() - tokenCreationTime.getTime()) / 1000);
      
      // If less than 60 seconds have passed, prevent new token generation
      if (diffInSeconds < 60) {
        const timeRemaining = 60 - diffInSeconds;
        console.log(`Rate limiting - ${timeRemaining} seconds remaining`);
        throw new Error(`Please wait ${timeRemaining} seconds before requesting another verification code.`);
      }
      
      console.log(`Deleting existing token for ${email}`);
      // Delete the old token
      await userDb.verificationToken.delete({
        where: { 
          identifier_token: {
            identifier: email,
            token: existingToken.token
          }
        },
      });
    }

    // Create a new token with optional metadata
    const tokenData: any = {
      identifier: email,
      token: code,
      expires,
    };
    
    // Add metadata if provided
    if (metadata) {
      console.log('Adding metadata to token:', Object.keys(metadata));
      tokenData.metadata = JSON.stringify(metadata);
    }

    console.log(`Creating token in database for ${email} with data:`, tokenData);
    
    try {
      // Use any type to work around TypeScript issues with metadata field
      const verificationToken = await userDb.verificationToken.create({
        data: tokenData,
      }) as any;
      
      console.log(`Token created successfully:`, {
        email: verificationToken.identifier,
        code: verificationToken.token,
        hasMetadata: !!verificationToken.metadata
      });
    } catch (dbError: any) {
      console.error('Database error creating token:', dbError);
      throw new Error(`Failed to create verification token: ${dbError.message}`);
    }

    console.log(`Token generated successfully: ${code}`);
    return code;
  } catch (error) {
    console.error('Error generating verification token:', error);
    throw error;
  }
}

/**
 * Send verification email with the provided code
 */
export async function sendVerificationEmail(
  email: string,
  token: string,
  userName?: string
) {
  try {
    console.log(`Sending verification email to ${email} with token ${token}`);
    
    // Use provided userName or fall back to a friendly default
    const userDisplayName = userName || 'there';
    
    // Get current date for email
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Get the current year for copyright
    const currentYear = new Date().getFullYear();
    
    // Get the base URL for links
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nodesail.com';
    // Use png image for better email compatibility
    const logoUrl = getEmailLogoUrl(baseUrl);
    
    const result = await emailService.sendEmail({
      to: email,
      subject: 'Your Nodesail Account Verification Code',
      priority: 'high',
      listUnsubscribe: `<mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}?subject=unsubscribe-${email}>`,
      headers: {
        'X-Priority': '1',
        'X-MSMail-Priority': 'High',
        'Importance': 'High',
        'X-Entity-Ref-ID': `nodesail-verify-${Date.now()}`
      },
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light">
          <meta name="supported-color-schemes" content="light">
          <title>Verify Your Email</title>
          <!--[if mso]>
          <style>
            table {border-collapse:collapse;border-spacing:0;border:none;margin:0;}
            div, td {padding:0;}
            div {margin:0 !important;}
          </style>
          <noscript>
            <xml>
              <o:OfficeDocumentSettings>
                <o:PixelsPerInch>96</o:PixelsPerInch>
              </o:OfficeDocumentSettings>
            </xml>
          </noscript>
          <![endif]-->
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
              -webkit-text-size-adjust: 100%;
              -ms-text-size-adjust: 100%;
            }
            .email-container {
              max-width: 600px;
              margin: 0 auto; 
              padding: 20px;
              line-height: 1.5;
              color: #333333;
            }
            .header {
              text-align: center; 
              margin-bottom: 20px;
            }
            .footer {
              font-size: 12px; 
              color: #6b7280; 
              text-align: center; 
              margin-top: 30px; 
              padding-top: 15px; 
              border-top: 1px solid #e5e7eb;
            }
            .content {
              background-color: #f9fafb; 
              border-radius: 8px; 
              padding: 20px; 
              margin-bottom: 20px; 
              border: 1px solid #e5e7eb;
            }
            .verification-code {
              background-color: #ffffff; 
              padding: 15px; 
              text-align: center; 
              font-size: 28px; 
              letter-spacing: 6px; 
              margin: 25px 0; 
              border-radius: 6px; 
              border: 1px solid #e5e7eb; 
              font-weight: bold; 
              color: #4F46E5;
            }
            h2 {
              margin-top: 0; 
              color: #111827;
            }
            @media only screen and (max-width: 480px) {
              .email-container {
                width: 100% !important;
                padding: 10px !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <img src="${logoUrl}" alt="Nodesail Logo" width="180" height="45" style="max-width: 180px; height: auto; margin-bottom: 15px; -ms-interpolation-mode: bicubic; display: inline-block; border: none;">
              <p style="margin: 0; color: #666666;">${today}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${userDisplayName},</h2>
              <p>Thank you for creating a Nodesail account. To complete your registration, please use the verification code below:</p>
              
              <div class="verification-code">
                ${token}
              </div>
              
              <p>Enter this code on the verification page to activate your account.</p>
              <p>If you didn't create this account, please disregard this email.</p>
            </div>
            
            <div class="footer">
              <p>This is an automated message from Nodesail. Please do not reply to this email.</p>
              <p>The verification code will expire in 24 hours.</p>
              <p>&copy; ${currentYear} Nodesail. ${process.env.NEXT_PUBLIC_CONTACT_ADDRESS}.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Hello ${userDisplayName},

Thank you for creating a Nodesail account. To complete your registration, please use the verification code below:

${token}

Enter this code on the verification page to activate your account.

If you didn't create this account, please disregard this email.

This is an automated message from Nodesail. Please do not reply to this email.
The verification code will expire in 24 hours.

© ${currentYear} Nodesail. ${process.env.NEXT_PUBLIC_CONTACT_ADDRESS}
      `,
    });
    
    console.log('Email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw error;
  }
}

/**
 * Send password reset email with the provided token
 */
export async function sendPasswordResetEmail(
  email: string,
  token: string,
  userName?: string
) {
  try {
    console.log(`Sending password reset email to ${email} with token ${token}`);
    
    // Use provided userName or fall back to a friendly default
    const userDisplayName = userName || 'there';
    
    // Get current date for email
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Get the current year for copyright
    const currentYear = new Date().getFullYear();
    
    // Get the base URL for the reset URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nodesail.com';
    // Use png image for better email compatibility
    const logoUrl = getEmailLogoUrl(baseUrl);
    const resetUrl = `${baseUrl}/auth/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

    const result = await emailService.sendEmail({
      to: email,
      subject: 'Reset Your Nodesail Password',
      priority: 'high',
      listUnsubscribe: `<mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}?subject=unsubscribe-${email}>`,
      headers: {
        'X-Priority': '1',
        'X-MSMail-Priority': 'High',
        'Importance': 'High',
        'X-Entity-Ref-ID': `nodesail-reset-${Date.now()}`
      },
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light">
          <meta name="supported-color-schemes" content="light">
          <title>Reset Your Password</title>
          <!--[if mso]>
          <style>
            table {border-collapse:collapse;border-spacing:0;border:none;margin:0;}
            div, td {padding:0;}
            div {margin:0 !important;}
          </style>
          <noscript>
            <xml>
              <o:OfficeDocumentSettings>
                <o:PixelsPerInch>96</o:PixelsPerInch>
              </o:OfficeDocumentSettings>
            </xml>
          </noscript>
          <![endif]-->
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
              -webkit-text-size-adjust: 100%;
              -ms-text-size-adjust: 100%;
            }
            .email-container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              line-height: 1.5;
              color: #333333;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .footer {
              font-size: 12px;
              color: #6b7280;
              text-align: center;
              margin-top: 30px;
              padding-top: 15px;
              border-top: 1px solid #e5e7eb;
            }
            .content {
              background-color: #f9fafb;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 20px;
              border: 1px solid #e5e7eb;
            }
            .verification-code {
              background-color: #ffffff;
              padding: 15px;
              text-align: center;
              font-size: 28px;
              letter-spacing: 6px;
              margin: 25px 0;
              border-radius: 6px;
              border: 1px solid #e5e7eb;
              font-weight: bold;
              color: #4F46E5;
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .button {
              display: inline-block;
              background-color: #4F46E5;
              color: white !important;
              text-decoration: none;
              padding: 12px 30px;
              border-radius: 6px;
              font-weight: bold;
              font-size: 16px;
              border: 1px solid #3730A3;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            }
            .button:hover {
              background-color: #4338CA;
            }
            h2 {
              margin-top: 0;
              color: #111827;
            }
            @media only screen and (max-width: 480px) {
              .email-container {
                width: 100% !important;
                padding: 10px !important;
              }
              .button {
                display: block;
                width: 80%;
                margin: 0 auto;
                text-align: center;
              }
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <img src="${logoUrl}" alt="Nodesail Logo" width="180" height="45" style="max-width: 180px; height: auto; margin-bottom: 15px; -ms-interpolation-mode: bicubic; display: inline-block; border: none;">
              <p style="margin: 0; color: #666666;">${today}</p>
            </div>
            
            <div class="content">
              <h2>Hello ${userDisplayName},</h2>
              <p>We received a request to reset your password for your Nodesail account. Use the verification code below to reset your password:</p>
              
              <div class="verification-code">
                ${token}
              </div>
              
              <p>Or click the button below to reset your password:</p>
              
              <!--[if mso]>
              <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${resetUrl}" style="height:45px;v-text-anchor:middle;width:200px;" arcsize="10%" stroke="f" fillcolor="#4F46E5">
                <w:anchorlock/>
                <center>
              <![endif]-->
              <div class="button-container">
                <a href="${resetUrl}" class="button" target="_blank" style="color: #ffffff; display: inline-block; background-color: #4F46E5; text-decoration: none; padding: 12px 30px; border-radius: 6px; font-weight: bold;">Reset Password</a>
              </div>
              <!--[if mso]>
                </center>
              </v:roundrect>
              <![endif]-->
              
              <p>If you didn't request a password reset, please ignore this email or contact our support team if you have concerns about your account's security.</p>
            </div>
            
            <div class="footer">
              <p>This is an automated message from Nodesail. Please do not reply to this email.</p>
              <p>The password reset link will expire in 24 hours.</p>
              <p>&copy; ${currentYear} Nodesail. ${process.env.NEXT_PUBLIC_CONTACT_ADDRESS}.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Hello ${userDisplayName},

We received a request to reset your password for your Nodesail account. Use the verification code below to reset your password:

${token}

Or visit this URL to reset your password:
${resetUrl}

If you didn't request a password reset, please ignore this email or contact our support team if you have concerns about your account's security.

This is an automated message from Nodesail. Please do not reply to this email.
The password reset link will expire in 24 hours.

© ${currentYear} Nodesail. ${process.env.NEXT_PUBLIC_CONTACT_ADDRESS}
      `,
    });
    
    console.log('Password reset email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
}