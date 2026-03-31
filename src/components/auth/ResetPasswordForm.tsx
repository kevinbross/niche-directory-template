'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { resetPassword, type PasswordResetActionState } from '@/lib/actions/passwordReset';
import { resetPasswordSchema } from '@/lib/schemas/auth';

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, isPending] = useActionState<PasswordResetActionState | null, FormData>(resetPassword, null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateField(name: string, value: string) {
    // Individual field validation from shape -- cross-field refinement (password match) only runs on submit
    const fieldSchema = resetPasswordSchema.shape[name as keyof typeof resetPasswordSchema.shape];
    if (!fieldSchema) return;
    const result = fieldSchema.safeParse(value);
    setErrors((prev) => {
      const next = { ...prev };
      if (result.success) delete next[name];
      else next[name] = result.error.issues[0]?.message || 'Invalid';
      return next;
    });
  }

  function getFieldError(name: string): string | undefined {
    return errors[name] || state?.fieldErrors?.[name]?.[0];
  }

  const inputClass = (name: string) => {
    const base = 'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1';
    return getFieldError(name)
      ? `${base} border-red-400 focus:border-red-400 focus:ring-red-400`
      : `${base} border-gray-300 focus:border-brand-amber focus:ring-brand-amber`;
  };

  if (state?.success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <h3 className="text-lg font-bold text-text-heading">Password updated</h3>
        <p className="mt-2 text-sm text-text-muted">
          Your password has been reset. You can now sign in with your new password.
        </p>
        <Link href="/login" className="mt-4 inline-block rounded-lg bg-gradient-to-r from-amber to-[#d06a1e] px-6 py-2 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      {state?.error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="reset-password" className="block text-sm font-medium text-text-heading">New Password</label>
        <input
          type="password"
          name="password"
          id="reset-password"
          autoComplete="new-password"
          className={inputClass('password')}
          onBlur={(e) => validateField('password', e.target.value)}
        />
        {getFieldError('password') && <p className="mt-1 text-xs text-red-600">{getFieldError('password')}</p>}
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="block text-sm font-medium text-text-heading">Confirm Password</label>
        <input
          type="password"
          name="confirmPassword"
          id="reset-confirm-password"
          autoComplete="new-password"
          className={inputClass('confirmPassword')}
          onBlur={(e) => validateField('confirmPassword', e.target.value)}
        />
        {getFieldError('confirmPassword') && <p className="mt-1 text-xs text-red-600">{getFieldError('confirmPassword')}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-gradient-to-r from-amber to-[#d06a1e] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? 'Resetting...' : 'Reset Password'}
      </button>
    </form>
  );
}
