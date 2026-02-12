import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { sendMail } from "@/lib/mail";
import { getEmailLogoUrl } from "@/lib/email";

// Default footer settings for fallback
const defaultAddress = 'Old Satkhira Road, Khulna, KH 9253, Bangladesh';

async function getCompanyAddress() {
  try {
    // Fetch footer settings from API
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    
    if (!baseUrl) {
      throw new Error('NEXT_PUBLIC_APP_URL environment variable is required');
    }
    
    const response = await fetch(`${baseUrl}/api/site-settings?category=footer`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch footer settings');
    }

    const data = await response.json();
    return data.contactAddress || defaultAddress;
  } catch (error) {
    console.error('Error fetching company address:', error);
    return defaultAddress;
  }
}

export async function POST(req: NextRequest) {
  try {
    // Get the current user session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user is verified before allowing tier requests
    const { userDb } = await import('@/lib/user-db');
    const user = await userDb.user.findUnique({
      where: { id: session.user.id },
      select: { emailVerified: true, verified: true, suspended: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.suspended) {
      return NextResponse.json({ 
        error: 'Your account has been suspended. Please contact support.' 
      }, { status: 403 });
    }

    if (!user.emailVerified && !user.verified) {
      return NextResponse.json({ 
        error: 'Please verify your email address before requesting free tier services. Check your inbox for the verification link.' 
      }, { status: 403 });
    }

    const { email, application, purpose } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Missing email" },
        { status: 400 }
      );
    }

    // Verify email matches session user
    if (email !== session.user.email) {
      return NextResponse.json(
        { error: "Email mismatch" },
        { status: 400 }
      );
    }

    // Database check disabled until migration runs
    // We'll implement duplicate checking in a future update

    // Current year for copyright
    const currentYear = new Date().getFullYear();

    // Get the base URL for links
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nodesail.com';
    // Get logo URL with fallbacks for compatibility
    const logoUrl = getEmailLogoUrl(baseUrl);

    // Get company address from footer settings
    const companyAddress = await getCompanyAddress();

    // Format today's date
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Send email to user
    await sendMail({
      to: email,
      subject: "Your Nodesail Account Request Confirmation",
      headers: {
        'List-Unsubscribe': `<mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'cloud@nodesail.com'}?subject=unsubscribe-${email}>`,
        'X-Entity-Ref-ID': `nodesail-freetier-${Date.now()}`
      },
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light">
          <meta name="supported-color-schemes" content="light">
          <title>Free Tier Request Confirmation</title>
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
              line-height: 1.6;
              color: #2c3e50;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .content {
              background-color: #f8f9fa;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 20px;
              border: 1px solid #e9ecef;
            }
            .note-box {
              background-color: #e9f7fe;
              border-left: 4px solid #3498db;
              padding: 15px;
              margin: 20px 0;
            }
            .warning-box {
              background-color: #fff2f2;
              border-left: 4px solid #e74c3c;
              padding: 15px;
              margin: 20px 0;
            }
            .button {
              display: inline-block;
              background-color: #3498db;
              color: white;
              padding: 10px 20px;
              text-decoration: none;
              border-radius: 4px;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #7f8c8d;
              font-size: 12px;
            }
            h2 {
              color: #2c3e50;
              margin-top: 0;
            }
            ul {
              padding-left: 20px;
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
              <h2>Your Free Tier Request Has Been Received</h2>
              
              <p>Thank you for your interest in Nodesail! We've received your free tier request and our team is currently reviewing it.</p>
              
              <p><strong>What happens next?</strong></p>
              <ul>
                <li>Our team will verify your requested services</li>
                <li>Once approved, your free tier resources will be provisioned</li>
                <li>You'll be able to access your services from your account dashboard</li>
                <li>You'll receive another email when your tier is ready to use</li>
              </ul>
              
              <p>We recommend checking your dashboard periodically for updates on your tier status.</p>
              
              <div class="note-box">
                <p style="margin: 0; color: #2c3e50;">
                  <strong>Note:</strong> Free tier services are typically approved within 3-5 working days.
                </p>
              </div>
              
              <div class="warning-box">
                <p style="margin: 0; color: #c0392b;">
                  <strong>Important:</strong> Node requests are limited to one per user to ensure fair access for all users.
                </p>
              </div>
            </div>
            
            <p>If you have any questions about your request, please contact our support team:</p>
            <div style="text-align: center; margin: 20px 0; color: #ffffff">
              <a href="https://support.nodesail.com" class="button">Contact Support</a>
            </div>
            
            <div class="footer">
              <p>This is an automated message. Please do not reply to this email.</p>
              <p>&copy; ${currentYear} Nodesail. ${companyAddress}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
FREE TIER REQUEST CONFIRMATION

Thank you for your interest in Nodesail! We've received your free tier request and our team is currently reviewing it.

WHAT HAPPENS NEXT?
- Our team will verify your requested services
- Once approved, your free tier resources will be provisioned
- You'll be able to access your services from your account dashboard
- You'll receive another email when your tier is ready to use

We recommend checking your dashboard periodically for updates on your tier status.

NOTE: Free tier services are typically approved within 3-5 working days.

IMPORTANT: Account requests are limited to one per user to ensure fair access for all users.

If you have any questions about your free tier request, please contact our support team:
https://support.nodesail.com

This is an automated message. Please do not reply to this email.
© ${currentYear} Nodesail. ${companyAddress}
      `
    });

    // Send notification to admin
    const adminEmail = process.env.ADMIN_EMAIL;

    await sendMail({
      to: adminEmail,
      subject: "New Free Tier Request",
      headers: {
        'X-Entity-Ref-ID': `nodesail-freetier-admin-${Date.now()}`
      },
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Free Tier Request</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #2c3e50;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            h2 {
              color: #2c3e50;
              margin-top: 0;
              border-bottom: 1px solid #e9ecef;
              padding-bottom: 10px;
            }
            h3 {
              color: #2c3e50;
              margin-bottom: 5px;
            }
            .section {
              margin-bottom: 20px;
            }
            .alert {
              background-color: #fdf7e3;
              border-left: 4px solid #f39c12;
              padding: 15px;
              margin: 20px 0;
            }
            .alert p {
              margin: 0;
              color: #2c3e50;
            }
            .button {
              display: inline-block;
              background-color: #3498db;
              color: white;
              padding: 10px 20px;
              text-decoration: none;
              border-radius: 4px;
              margin-top: 10px;
            }
            .purpose {
              margin: 0;
              padding: 10px;
              background-color: #f8f9fa;
              border-radius: 4px;
              border: 1px solid #e9ecef;
            }
            p {
              margin: 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>New Free Tier Request</h2>
            
            <div class="section">
              <h3>User Information</h3>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Name:</strong> ${session.user.name || 'Not provided'}</p>
              <p><strong>User ID:</strong> ${session.user.id}</p>
              <p><strong>Request Date:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <div class="section">
              <h3>Requested Services</h3>
              <p><strong>Application:</strong> ${application ? application.name : "No application selected"}</p>
              ${application ? `<p><strong>Category:</strong> ${application.category}</p>` : ''}
            </div>
            
            <div class="section">
              <h3>Purpose & Requirements</h3>
              <p class="purpose">${purpose || 'No purpose specified'}</p>
            </div>
            
            <div class="alert">
              <p>
                <strong>Action Required:</strong> Please review and approve this request in the admin dashboard.
              </p>
            </div>
            
            <a href="https://admin.nodesail.com/tier-requests" class="button">Review Request</a>
          </div>
        </body>
        </html>
      `,
      text: `
NEW FREE TIER REQUEST

USER INFORMATION
Email: ${email}
Name: ${session.user.name || 'Not provided'}
User ID: ${session.user.id}
Request Date: ${new Date().toLocaleString()}

REQUESTED SERVICES
Application: ${application ? application.name : "No application selected"}
${application ? `Category: ${application.category}` : ''}

PURPOSE & REQUIREMENTS
${purpose || 'No purpose specified'}

ACTION REQUIRED: Please review and approve this request in the admin dashboard.

Review Request: https://admin.nodesail.com/tier-requests
      `
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Error sending tier request emails:", error);
    return NextResponse.json(
      { error: "Failed to send tier request emails" },
      { status: 500 }
    );
  }
}