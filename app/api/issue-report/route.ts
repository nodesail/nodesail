import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/auth-options';
import { uploadToCloudinary, CloudinaryUploadResult } from '@/lib/cloudinary';
import emailService from '@/lib/email-service';
import { getEmailLogoUrl } from '@/lib/email';

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Allowed file types
const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export async function POST(request: NextRequest) {
  try {
    // Get session for authentication
    const session = await getServerSession(authOptions);
    
    // Parse form data
    const formData = await request.formData();
    const description = formData.get('description') as string;
    const email = formData.get('email') as string || null;
    const file = formData.get('file') as File | null;
    
    // Validate required fields
    if (!description) {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Process file upload if present
    let fileUploadResult: CloudinaryUploadResult | null = null;
    
    if (file) {
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'File size exceeds the 5MB limit' },
          { status: 400 }
        );
      }
      
      // Validate file type
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: 'Only image files are allowed (JPEG, PNG, GIF, WebP)' },
          { status: 400 }
        );
      }
      
      // Convert file to buffer for Cloudinary upload
      const fileBuffer = Buffer.from(await file.arrayBuffer());
      
      // Upload to Cloudinary
      fileUploadResult = await uploadToCloudinary(fileBuffer, {
        folder: 'issue-reports',
        public_id: `issue_${Date.now()}`,
      });
    }
    
    // Get admin email from environment
    const adminEmail = process.env.ADMIN_EMAIL || 'support@nodesail.com';
    
    // Current year for copyright
    const currentYear = new Date().getFullYear();
    
    // Get the base URL for links
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nodesail.com';
    
    // Get logo URL for email
    const logoUrl = getEmailLogoUrl(baseUrl);
    
    // Send email notification to admin
    await emailService.sendEmail({
      to: adminEmail,
      subject: `[Issue Report] ${fileUploadResult ? 'Attachment' : 'No Attachment'} from ${email || 'Not Provided'}`,
      priority: 'high',
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Issue Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .content {
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 5px;
              margin-bottom: 20px;
            }
            .footer {
              font-size: 12px;
              color: #777;
              text-align: center;
              margin-top: 20px;
            }
            .issue-details {
              margin-top: 20px;
            }
            .issue-details dt {
              font-weight: bold;
              margin-top: 10px;
            }
            .issue-details dd {
              margin-left: 0;
              margin-bottom: 10px;
            }
            .attachment {
              margin-top: 20px;
              padding: 10px;
              background-color: #eee;
              border-radius: 5px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${logoUrl}" alt="Nodesail Logo" style="max-width: 200px;">
          </div>
          
          <div class="content">
            <h2>New Issue Report Submitted</h2>
            <p>A new issue report has been submitted through the contact form.</p>
            
            <dl class="issue-details">
              <dt>Submitted by:</dt>
              <dd>${email || 'Not Provided'}</dd>
              
              <dt>Description:</dt>
              <dd>${description.replace(/\n/g, '<br>')}</dd>
              
              ${session ? `
              <dt>User Account:</dt>
              <dd>${session.user?.name || 'N/A'} (${session.user?.email || 'N/A'})</dd>
              ` : ''}
              
              ${fileUploadResult ? `
              <dt>Attachment:</dt>
              <dd class="attachment">
                <a href="${fileUploadResult.secure_url}" target="_blank">
                  View Attachment (${(fileUploadResult.bytes / 1024).toFixed(2)} KB)
                </a>
              </dd>
              ` : ''}
            </dl>
          </div>
          
          <div class="footer">
            <p>This is an automated message from the Nodesail issue reporting system.</p>
            <p>&copy; ${currentYear} Nodesail</p>
          </div>
        </body>
        </html>
      `,
      text: `
New Issue Report Submitted

A new issue report has been submitted through the contact form.

ISSUE DETAILS:
Submitted by: ${email || 'Not Provided'}
Description: ${description}

${session ? `User Account: ${session.user?.name || 'N/A'} (${session.user?.email || 'N/A'})` : ''}

${fileUploadResult ? `Attachment: ${fileUploadResult.secure_url}` : ''}

This is an automated message from the Nodesail issue reporting system.
© ${currentYear} Nodesail
      `,
    });
    
    // Send confirmation email to user
    if (email) {
      await emailService.sendEmail({
        to: email,
        subject: 'Your Issue Report Has Been Received - Nodesail',
        html: `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Issue Report Confirmation</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .header {
                text-align: center;
                margin-bottom: 20px;
              }
              .content {
                background-color: #f9f9f9;
                padding: 20px;
                border-radius: 5px;
                margin-bottom: 20px;
              }
              .footer {
                font-size: 12px;
                color: #777;
                text-align: center;
                margin-top: 20px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <img src="${logoUrl}" alt="Nodesail Logo" style="max-width: 200px;">
            </div>
            
            <div class="content">
              <h2>Thank You for Your Report</h2>
              <p>Hello ${email},</p>
              <p>We have received your issue report regarding "${fileUploadResult ? 'Attachment' : 'No Attachment'}".</p>
              <p>Our team will review your submission and take appropriate action. If we need additional information, we'll contact you at this email address.</p>
              <p>Thank you for helping us improve Nodesail.</p>
            </div>
            
            <div class="footer">
              <p>This is an automated message. Please do not reply to this email.</p>
              <p>&copy; ${currentYear} Nodesail</p>
            </div>
          </body>
          </html>
        `,
        text: `
Thank You for Your Report

Hello ${email},

We have received your issue report regarding "${fileUploadResult ? 'Attachment' : 'No Attachment'}".

Our team will review your submission and take appropriate action. If we need additional information, we'll contact you at this email address.

Thank you for helping us improve Nodesail.

This is an automated message. Please do not reply to this email.
© ${currentYear} Nodesail
        `,
      });
    }
    
    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Issue report submitted successfully',
      attachment: fileUploadResult ? {
        url: fileUploadResult.secure_url,
        type: fileUploadResult.resource_type,
        format: fileUploadResult.format,
      } : null,
    });
    
  } catch (error) {
    console.error('Error processing issue report:', error);
    return NextResponse.json(
      { error: 'Failed to process issue report' },
      { status: 500 }
    );
  }
} 