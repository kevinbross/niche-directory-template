import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';
import { verifySession, type SessionPayload } from './session';

// React cache() deduplicates verifySession calls within a single render pass.
// If multiple server components on the same page call requireAuth(),
// the JWT is verified only once.

export const requireAuth = cache(async (): Promise<SessionPayload> => {
  const session = await verifySession();

  if (!session) {
    redirect('/login');
  }

  return session;
});

// For components that optionally show auth-aware UI (e.g., Header)
// Does NOT redirect -- returns null if not authenticated
export const getOptionalSession = cache(async (): Promise<SessionPayload | null> => {
  return verifySession();
});
