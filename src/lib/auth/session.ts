import 'server-only';

import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';

// Cookie configuration per CONTEXT.md decisions
const COOKIE_NAME = 'th_session';
const SECRET = new TextEncoder().encode(process.env.SESSION_SECRET);
// SESSION_SECRET must be a random 32+ character string set in .env

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET environment variable is required');
}

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  expiresAt: number; // Unix timestamp
}

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days per CONTEXT.md

export async function createSession(userId: string, email: string): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const token = await new SignJWT({
    userId,
    email,
    expiresAt: expiresAt.getTime(),
  } satisfies Omit<SessionPayload, keyof JWTPayload>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(SECRET);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });

  // Non-httpOnly indicator cookie for client-side UI (Header auth links)
  // Contains no sensitive data -- just signals "logged in" to client JS
  cookieStore.set('th_logged_in', '1', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function verifySession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, SECRET, {
      algorithms: ['HS256'],
    });

    // Type-narrow: ensure our custom fields exist
    if (!payload.userId || !payload.email) return null;

    return payload as SessionPayload;
  } catch {
    // Token expired, tampered, or invalid
    return null;
  }
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  cookieStore.delete('th_logged_in');
}
