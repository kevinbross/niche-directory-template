import { Resend } from 'resend';
import { SITE_NAME, EMAIL_FROM } from '../config';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLeadNotificationEmail(details: {
  businessName: string;
  name: string;
  email: string;
  phone: string | null;
  zipCode: string;
  serviceNeeded: string;
  message: string | null;
}) {
  const { businessName, name, email, phone, zipCode, serviceNeeded, message } = details;

  await resend.emails.send({
    from: EMAIL_FROM,
    to: process.env.NOTIFICATION_EMAIL || 'admin@yourdomain.com',
    subject: `New Lead: ${serviceNeeded} in ${zipCode} for ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a2332;">New Quote Request</h2>
        <p style="color: #555;">A homeowner has requested a quote on ${SITE_NAME}.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #888; width: 140px;">Business</td><td style="padding: 8px 0; font-weight: bold;">${businessName}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Name</td><td style="padding: 8px 0;">${name}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Email</td><td style="padding: 8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Phone</td><td style="padding: 8px 0;">${phone || 'Not provided'}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Zip Code</td><td style="padding: 8px 0;">${zipCode}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Service Needed</td><td style="padding: 8px 0;">${serviceNeeded}</td></tr>
          ${message ? `<tr><td style="padding: 8px 0; color: #888; vertical-align: top;">Message</td><td style="padding: 8px 0;">${message}</td></tr>` : ''}
        </table>
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #888; font-size: 12px;">Sent by ${SITE_NAME} Lead Capture</p>
      </div>
    `,
  });
}
