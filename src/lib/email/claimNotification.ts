import { Resend } from 'resend';
import { SITE_NAME, EMAIL_FROM } from '../config';

const resend = new Resend(process.env.RESEND_API_KEY);

// Send 6-digit verification code to contractor
export async function sendClaimVerificationEmail(details: {
  to: string;
  businessName: string;
  code: string;
}) {
  const { to, businessName, code } = details;
  await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject: `Your verification code for ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a2332;">Claim Verification Code</h2>
        <p style="color: #555;">
          You are claiming <strong>${businessName}</strong> on ${SITE_NAME}.
          Enter this code to verify your claim:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <span style="display: inline-block; background: #f3f4f6; padding: 16px 32px; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1a2332;">
            ${code}
          </span>
        </div>
        <p style="color: #888; font-size: 14px;">
          This code expires in 1 hour. If you did not request this, you can safely ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #888; font-size: 12px;">Sent by ${SITE_NAME}</p>
      </div>
    `,
  });
}

// Notify admin of new claim submission
export async function sendClaimAdminNotification(details: {
  businessName: string;
  businessEmail: string | null;
  businessPhone: string;
  contactEmail: string;
  claimantEmail: string;
  claimantName: string | null;
  autoApproved: boolean;
  autoMatchReason: string | null;
}) {
  const { businessName, businessEmail, businessPhone, contactEmail, claimantEmail, claimantName, autoApproved, autoMatchReason } = details;
  await resend.emails.send({
    from: EMAIL_FROM,
    to: process.env.NOTIFICATION_EMAIL || 'admin@yourdomain.com',
    subject: `Claim ${autoApproved ? 'Auto-Approved' : 'Needs Review'}: ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a2332;">New Claim ${autoApproved ? '(Auto-Approved)' : '(Pending Review)'}</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #888; width: 160px;">Business</td><td style="padding: 8px 0; font-weight: bold;">${businessName}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Business Email</td><td style="padding: 8px 0;">${businessEmail || 'Not on file'}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Business Phone</td><td style="padding: 8px 0;">${businessPhone}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Contact Email Used</td><td style="padding: 8px 0;">${contactEmail}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Claimant</td><td style="padding: 8px 0;">${claimantName || 'N/A'} (${claimantEmail})</td></tr>
          ${autoApproved ? `<tr><td style="padding: 8px 0; color: #888;">Auto-Match</td><td style="padding: 8px 0; color: #16a34a; font-weight: bold;">${autoMatchReason}</td></tr>` : ''}
        </table>
        ${!autoApproved ? '<p style="color: #e87722; font-weight: bold; margin-top: 16px;">Action needed: Review and approve/reject this claim.</p>' : ''}
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #888; font-size: 12px;">Sent by ${SITE_NAME} Claim System</p>
      </div>
    `,
  });
}

// Notify contractor of claim status change (CLAM-05)
export async function sendClaimStatusEmail(details: {
  to: string;
  businessName: string;
  status: 'approved' | 'rejected';
  reviewNotes?: string;
}) {
  const { to, businessName, status, reviewNotes } = details;
  const isApproved = status === 'approved';
  await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject: isApproved
      ? `Your claim for ${businessName} has been approved!`
      : `Update on your claim for ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a2332;">${isApproved ? 'Claim Approved!' : 'Claim Update'}</h2>
        <p style="color: #555;">
          ${isApproved
            ? `Your claim for <strong>${businessName}</strong> has been approved. Your listing now displays a "Claimed &amp; Verified" badge.`
            : `We were unable to verify your claim for <strong>${businessName}</strong> at this time.`}
        </p>
        ${reviewNotes ? `<p style="color: #555; background: #f3f4f6; padding: 12px; border-radius: 8px;">${reviewNotes}</p>` : ''}
        ${isApproved ? `
        <p style="color: #888; font-size: 14px; margin-top: 16px;">Coming soon: Upload proof of insurance, licensing, and certifications to boost your visibility in the directory. We'll notify you when self-verification launches.</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard"
             style="display: inline-block; background: #e87722; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Go to Your Dashboard
          </a>
        </div>
        ` : ''}
        <hr style="border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #888; font-size: 12px;">Sent by ${SITE_NAME}</p>
      </div>
    `,
  });
}
