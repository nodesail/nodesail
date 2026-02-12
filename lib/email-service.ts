import nodemailer, { Transporter, TransportOptions } from 'nodemailer';

// Type for email options
export type EmailOptions = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  text?: string;
  attachments?: any[];
  cc?: string | string[];
  bcc?: string | string[];
  priority?: 'high' | 'normal' | 'low';
  headers?: Record<string, string>;
  listUnsubscribe?: string;
};

// Type for email transport configuration
export type EmailTransportConfig = {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  requireTLS?: boolean;
  opportunisticTLS?: boolean;
  debug?: boolean;
  logger?: boolean;
  dkim?: any; // DKIM configuration
};

// Provider-specific configurations
const providerConfigurations: Record<string, Partial<EmailTransportConfig>> = {
  'gmail': {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
  },
  'amazon-ses': {
    requireTLS: true,
    opportunisticTLS: true,
    secure: false,
  },
  'sendgrid': {
    host: 'smtp.sendgrid.net',
    port: 587,
    secure: false,
  },
  'mailgun': {
    host: 'smtp.mailgun.org',
    port: 587,
    secure: false,
  },
  'brevo': {
    host: 'smtp.brevo.com',
    port: 587,
    secure: false,
  },
  'zoho': {
    host: 'smtp.zoho.com',
    port: 587,
    secure: false,
  },
  'office365': {
    host: 'smtp.office365.com',
    port: 587,
    secure: false,
    requireTLS: true,
  },
};

// EmailService class for handling all email operations
export class EmailService {
  private static instance: EmailService;
  private transporter: Transporter;
  private defaultSender: string;
  private contactEmail: string;

  private constructor() {
    // Get provider configuration
    const provider = process.env.SMTP_PROVIDER || 'custom';
    const providerConfig = providerConfigurations[provider] || {};
    
    // Build configuration with environment variables, falling back to provider defaults
    const config: EmailTransportConfig = {
      host: process.env.SMTP_HOST || providerConfig.host || '',
      port: parseInt(process.env.SMTP_PORT || (providerConfig.port || 587).toString()),
      secure: process.env.SMTP_SECURE === 'true' || providerConfig.secure || false,
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASSWORD || '',
      },
      requireTLS: process.env.SMTP_REQUIRE_TLS === 'true' || providerConfig.requireTLS,
      opportunisticTLS: providerConfig.opportunisticTLS,
      debug: process.env.NODE_ENV === 'development',
      logger: process.env.NODE_ENV === 'development',
    };

    // Create transport
    this.transporter = nodemailer.createTransport(config as TransportOptions);

    // Set default sender
    const fromName = process.env.SMTP_FROM_NAME || 'Nodesail';
    const fromEmail = process.env.SMTP_FROM || 'no-reply@nodesail.com';
    this.defaultSender = `"${fromName}" <${fromEmail}>`;
    
    // Contact email for unsubscribe
    this.contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'cloud@nodesail.com';
  }

  // Get singleton instance
  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  // Verify connection to the SMTP server
  public async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }

  // Format image dimensions for email images - improves deliverability
  private formatImageStyle(src: string, alt: string, width: number = 180): string {
    const height = 'auto';
    return `<img src="${src}" alt="${alt}" width="${width}" height="${height}" style="max-width: ${width}px; height: ${height}; margin-bottom: 15px; -ms-interpolation-mode: bicubic; display: inline-block; border: none;" />`;
  }

  // Add email deliverability headers
  private addDeliverabilityHeaders(options: EmailOptions): Record<string, string> {
    const messageId = `<${Date.now()}-${Math.random().toString(36).substring(2, 15)}@nodesail.com>`;
    const domain = (options.from || this.defaultSender).split('@')[1]?.replace(/[<>]/g, '') || 'nodesail.com';
    
    // Create headers for better deliverability
    const deliveryHeaders: Record<string, string> = {
      'Message-ID': messageId,
      'X-Entity-Ref-ID': `nodesail-${Date.now()}`,
      'List-Unsubscribe': options.listUnsubscribe || `<mailto:${this.contactEmail}?subject=unsubscribe>`,
      'X-Auto-Response-Suppress': 'OOF, AutoReply',
      'Precedence': 'bulk',
      'X-Mailer': 'Nodesail-Mailer/1.0',
      'X-Report-Abuse': `Please report abuse to ${this.contactEmail}`,
      ...options.headers
    };
    
    return deliveryHeaders;
  }

  // Process HTML to improve image deliverability
  private optimizeHtmlForDelivery(html: string): string {
    // Make relative image paths absolute
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nodesail.com';
    
    // Add proper image dimensions and styles - this helps prevent Gmail from hiding images
    let optimizedHtml = html.replace(/<img\s+src="([^"]+)"\s+alt="([^"]+)"[^>]*>/gi, (match, src, alt) => {
      // Convert relative URLs to absolute
      const absoluteSrc = src.startsWith('http') ? src : `${baseUrl}${src.startsWith('/') ? '' : '/'}${src}`;
      return this.formatImageStyle(absoluteSrc, alt);
    });
    
    // Inline basic styles for better email client rendering
    optimizedHtml = optimizedHtml.replace('<body', '<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;"');
    
    return optimizedHtml;
  }

  // Send an email
  public async sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: any }> {
    try {
      // Create email with from address and text fallback
      const emailOptions = {
        from: options.from || this.defaultSender,
        to: options.to,
        cc: options.cc,
        bcc: options.bcc,
        subject: options.subject,
        text: options.text || options.html.replace(/<[^>]*>/g, ''), // Convert HTML to plain text as fallback
        html: this.optimizeHtmlForDelivery(options.html),
        attachments: options.attachments || [],
        headers: this.addDeliverabilityHeaders(options),
        priority: options.priority || 'normal'
      };

      // Send the email
      const info = await this.transporter.sendMail(emailOptions);
      console.log(`Email sent: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending email:', error);
      
      // In development, log details but don't fail completely
      if (process.env.NODE_ENV === 'development') {
        console.log('Email sending would have failed, but continuing in development mode.');
        console.log('To:', options.to);
        console.log('Subject:', options.subject);
        console.log('HTML length:', options.html.length);
        return { success: false, error: 'Email sending skipped in development' };
      }
      
      return { success: false, error };
    }
  }

  // Helper method to get default sender
  public getDefaultSender(): string {
    return this.defaultSender;
  }
}

// Export default instance for convenience
const emailService = EmailService.getInstance();
export default emailService; 