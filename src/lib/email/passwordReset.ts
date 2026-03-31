import { Resend } from 'resend';
import { SITE_NAME, EMAIL_FROM } from '../config';

const resend = new Resend(process.env.RESEND_API_KEY);

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function sendPasswordResetEmail(details: {
  email: string;
  resetToken: string;
}) {
  const { email, resetToken } = details;
  const resetUrl = `${APP_URL}/reset-password?token=${resetToken}`;

  await resend.emails.send({
    from: EMAIL_FROM,
    to: email,
    subject: 'Reset your ${SITE_NAME} password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a2332;">Password Reset Request</h2>
        <p style="color: #555;">
          You requested a password reset for your ${SITE_NAME} contractor account.
          Click the button below to set a new password.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}"
             style="display: inline-block; background: #e87722; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p style="color: #888; font-size: 14px;">
          This link expires in 1 hour. If you did not request this reset, you can safely ignore this email.
        </p>
        <p style="color: #888; font-size: 12px;">
          If the button does not work, copy and paste this link into your browser:<br />
          <a href="${resetUrl}" style="color: #e87722;">${resetUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #888; font-size: 12px;">Sent by ${SITE_NAME}</p>
      </div>
    `,
  });
}
