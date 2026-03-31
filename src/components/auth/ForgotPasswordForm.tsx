'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { requestPasswordReset, type PasswordResetActionState } from '@/lib/actions/passwordReset';
import { forgotPasswordSchema } from '@/lib/schemas/auth';

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState<PasswordResetActionState | null, FormData>(requestPasswordReset, null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateField(name: string, value: string) {
    const fieldSchema = forgotPasswordSchema.shape[name as keyof typeof forgotPasswordSchema.shape];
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
        <h3 className="text-lg font-bold text-text-heading">Check your email</h3>
        <p className="mt-2 text-sm text-text-muted">
          If an account exists with that email, we have sent a password reset link.
          Check your inbox and spam folder.
        </p>
        <Link href="/login" className="mt-4 inline-block text-sm text-brand-amber hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="forgot-email" className="block text-sm font-medium text-text-heading">Email</label>
        <input
          type="email"
          name="email"
          id="forgot-email"
          autoComplete="email"
          className={inputClass('email')}
          onBlur={(e) => validateField('email', e.target.value)}
        />
        {getFieldError('email') && <p className="mt-1 text-xs text-red-600">{getFieldError('email')}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-gradient-to-r from-amber to-[#d06a1e] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? 'Sending...' : 'Send Reset Link'}
      </button>

      <p className="text-center text-sm text-text-muted">
        Remember your password?{' '}
        <Link href="/login" className="text-brand-amber hover:underline">Sign in</Link>
      </p>
    </form>
  );
}
