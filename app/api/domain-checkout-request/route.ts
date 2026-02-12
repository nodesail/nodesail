import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import emailService from '@/lib/email-service';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@nodesail.com';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      domain, 
      provider, 
      userEmail,
      registrationPeriod,
      sslOption,
      accountType,
      firstName,
      lastName,
      businessName,
      address,
      city,
      state,
      zipCode,
      country,
      phone,
      price
    } = body;

    if (!domain || !provider) {
      return NextResponse.json(
        { error: 'Domain and provider are required' },
        { status: 400 }
      );
    }

    // Generate a request ID
    const requestId = `DOM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const customerName = accountType === 'business' ? businessName : `${firstName} ${lastName}`;
    
    // Send email to admin
    try {
      await emailService.sendEmail({
        to: ADMIN_EMAIL,
        subject: `New Domain Order: ${domain}`,
        html: `
          <h2>New Domain Order Received</h2>
          <p><strong>Request ID:</strong> ${requestId}</p>
          <p><strong>Domain:</strong> ${domain}</p>
          <p><strong>Provider:</strong> ${provider}</p>
          <p><strong>Registration Period:</strong> ${registrationPeriod} year(s)</p>
          <p><strong>SSL Option:</strong> ${sslOption}</p>
          <p><strong>Total Price:</strong> $${price}</p>
          
          <h3>Customer Information</h3>
          <p><strong>Account Type:</strong> ${accountType}</p>
          <p><strong>Name:</strong> ${customerName}</p>
          <p><strong>Email:</strong> ${userEmail}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          
          <h3>Billing Address</h3>
          <p>${address}</p>
          <p>${city}, ${state} ${zipCode}</p>
          <p>${country}</p>
          
          <p>Please process this domain order and contact the customer.</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send admin email:', emailError);
    }

    // Send confirmation email to user
    try {
      await emailService.sendEmail({
        to: userEmail,
        subject: `Domain Order Confirmation - ${domain}`,
        html: `
          <h2>Thank you for your domain order!</h2>
          <p>Dear ${customerName},</p>
          
          <p>We have received your domain registration request for <strong>${domain}</strong>.</p>
          
          <h3>Order Details</h3>
          <p><strong>Request ID:</strong> ${requestId}</p>
          <p><strong>Domain:</strong> ${domain}</p>
          <p><strong>Provider:</strong> ${provider}</p>
          <p><strong>Registration Period:</strong> ${registrationPeriod} year(s)</p>
          <p><strong>SSL Certificate:</strong> ${sslOption}</p>
          <p><strong>Total Amount:</strong> $${price}</p>
          
          <h3>Next Steps</h3>
          <p>Our Nodesail team will review your order and contact you shortly with:</p>
          <ul>
            <li>Payment instructions</li>
            <li>Domain setup details</li>
            <li>Estimated completion time</li>
          </ul>
          
          <p>Please allow 1-2 business days for our team to process your request.</p>
          
          <p>If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>The Nodesail Team</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send user email:', emailError);
    }

    console.log('Domain checkout request processed:', {
      requestId,
      domain,
      provider,
      userEmail,
      userId: session.user.id
    });

    return NextResponse.json({
      success: true,
      requestId,
      message: 'Domain checkout request submitted successfully'
    });

  } catch (error) {
    console.error('Domain checkout request error:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing domain request' },
      { status: 500 }
    );
  }
}
