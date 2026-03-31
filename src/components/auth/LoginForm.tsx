'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { login, type AuthActionState } from '@/lib/actions/auth';
import { loginSchema } from '@/lib/schemas/auth';

interface LoginFormProps {
  callbackUrl?: string;
}

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState<AuthActionState | null, FormData>(login, null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateField(name: string, value: string) {
    const fieldSchema = loginSchema.shape[name as keyof typeof loginSchema.shape];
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

  return (
    <form action={formAction} className="space-y-4">
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

      {state?.error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-text-heading">Email</label>
        <input
          type="email"
          name="email"
          id="login-email"
          autoComplete="email"
          className={inputClass('email')}
          onBlur={(e) => validateField('email', e.target.value)}
        />
        {getFieldError('email') && <p className="mt-1 text-xs text-red-600">{getFieldError('email')}</p>}
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-text-heading">Password</label>
        <input
          type="password"
          name="password"
          id="login-password"
          autoComplete="current-password"
          className={inputClass('password')}
          onBlur={(e) => validateField('password', e.target.value)}
        />
        {getFieldError('password') && <p className="mt-1 text-xs text-red-600">{getFieldError('password')}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-gradient-to-r from-amber to-[#d06a1e] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? 'Signing in...' : 'Sign In'}
      </button>

      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-brand-amber hover:underline">Forgot password?</Link>
        <Link href="/signup" className="text-brand-amber hover:underline">Create account</Link>
      </div>
    </form>
  );
}
