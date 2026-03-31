'use server';

import crypto from 'crypto';
import { forgotPasswordSchema, resetPasswordSchema } from '@/lib/schemas/auth';
import { hashPassword } from '@/lib/auth/password';
import { getUserByEmail } from '@/db/queries/auth';
import {
  createPasswordResetToken,
  getValidResetToken,
  markTokenUsed,
  updateUserPassword,
} from '@/db/queries/passwordReset';
import { sendPasswordResetEmail } from '@/lib/email/passwordReset';

export type PasswordResetActionState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function requestPasswordReset(
  _prevState: PasswordResetActionState | null,
  formData: FormData
): Promise<PasswordResetActionState> {
  const raw = { email: formData.get('email') as string };

  const result = forgotPasswordSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please enter a valid email address.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    // Always return success to prevent email enumeration
    // (even if user doesn't exist, show same message)
    const user = await getUserByEmail(result.data.email);

    if (user) {
      // Generate a random token
      const rawToken = crypto.randomBytes(32).toString('hex');
      // Store SHA-256 hash (never store raw token in DB)
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await createPasswordResetToken({
        userId: user.id,
        tokenHash,
        expiresAt,
      });

      // Send email with the RAW token (not the hash)
      await sendPasswordResetEmail({
        email: user.email,
        resetToken: rawToken,
      });
    }

    // Always return success (no email enumeration)
    return {
      success: true,
    };
  } catch (error) {
    console.error('Password reset request error:', error);
    return {
      success: false,
      error: 'Something went wrong. Please try again.',
    };
  }
}

export async function resetPassword(
  _prevState: PasswordResetActionState | null,
  formData: FormData
): Promise<PasswordResetActionState> {
  const raw = {
    token: formData.get('token') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  const result = resetPasswordSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    // Hash the incoming token to compare with stored hash
    const tokenHash = crypto.createHash('sha256').update(result.data.token).digest('hex');

    // Find valid (not used, not expired) token
    const tokenRecord = await getValidResetToken(tokenHash);
    if (!tokenRecord) {
      return {
        success: false,
        error: 'This reset link is invalid or has expired. Please request a new one.',
      };
    }

    // Hash new password
    const newPasswordHash = await hashPassword(result.data.password);

    // Update password
    await updateUserPassword(tokenRecord.user.id, newPasswordHash);

    // Mark token as used (single-use enforcement)
    await markTokenUsed(tokenRecord.token.id);

    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: 'Something went wrong. Please try again.',
    };
  }
}
