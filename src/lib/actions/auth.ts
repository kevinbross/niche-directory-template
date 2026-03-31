'use server';

import { redirect } from 'next/navigation';
import { signupSchema, loginSchema } from '@/lib/schemas/auth';
import { hashPassword, comparePassword } from '@/lib/auth/password';
import { createSession, deleteSession } from '@/lib/auth/session';
import { getUserByEmail, createUser } from '@/db/queries/auth';

export type AuthActionState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function signup(
  _prevState: AuthActionState | null,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  // Validate with Zod
  const result = signupSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    // Check if email already exists
    const existing = await getUserByEmail(result.data.email);
    if (existing) {
      return {
        success: false,
        error: 'An account with this email already exists. Try logging in instead.',
      };
    }

    // Hash password with bcryptjs
    const passwordHash = await hashPassword(result.data.password);

    // Create user
    const user = await createUser({
      email: result.data.email,
      passwordHash,
    });

    // Create session (sets JWT cookie)
    await createSession(user.id, user.email);
  } catch (error) {
    console.error('Signup error:', error);
    return {
      success: false,
      error: 'Something went wrong. Please try again.',
    };
  }

  // Redirect to dashboard (outside try/catch because redirect throws NEXT_REDIRECT)
  redirect('/dashboard');
}

export async function login(
  _prevState: AuthActionState | null,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  // Validate with Zod
  const result = loginSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    // Find user
    const user = await getUserByEmail(result.data.email);
    if (!user) {
      // Generic message to prevent email enumeration
      return {
        success: false,
        error: 'Invalid email or password.',
      };
    }

    // Compare password
    const valid = await comparePassword(result.data.password, user.passwordHash);
    if (!valid) {
      return {
        success: false,
        error: 'Invalid email or password.',
      };
    }

    // Create session (sets JWT cookie)
    await createSession(user.id, user.email);
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: 'Something went wrong. Please try again.',
    };
  }

  // Read callbackUrl from form data for post-login redirect
  const callbackUrl = formData.get('callbackUrl') as string;
  redirect(callbackUrl || '/dashboard');
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect('/login');
}
