import emailService, { EmailOptions } from './email-service';

export async function sendMail({ to, subject, html, from, text }: EmailOptions) {
  try {
    const result = await emailService.sendEmail({
      to,
      subject,
      html,
      text,
      from
    });
    
    return result;
  } catch (error) {
    console.error('Error in sendMail:', error);
    throw error;
  }
} 