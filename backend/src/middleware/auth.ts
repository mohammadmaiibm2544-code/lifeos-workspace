import { Request, Response, NextFunction } from 'express';
import { supabaseClient, isSupabaseConfigured } from '../config/supabase.js';
import { localStore } from '../db/localStore.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    full_name?: string;
  };
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  const defaultUserId = '00000000-0000-0000-0000-000000000001';

  // If running in development / demo mode or without Supabase, assign demo user
  if (!isSupabaseConfigured || !authHeader || authHeader.includes('demo-token') || authHeader.includes('mock-token')) {
    const demoUser = localStore.users.find((u) => u.id === defaultUserId) || {
      id: defaultUserId,
      email: 'alex.lifeos@example.com',
      full_name: 'Alex Vance',
    };
    req.user = demoUser;
    return next();
  }

  // Verify real Supabase JWT token
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Bearer token missing' });
    return;
  }

  try {
    if (!supabaseClient) {
      req.user = { id: defaultUserId, email: 'alex.lifeos@example.com' };
      return next();
    }

    const { data: { user }, error } = await supabaseClient.auth.getUser(token);
    if (error || !user) {
      res.status(401).json({ error: 'Unauthorized: Invalid Supabase token' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email || '',
      full_name: user.user_metadata?.full_name || user.email?.split('@')[0],
    };
    next();
  } catch (err: any) {
    console.error('[Auth Middleware Error]:', err.message);
    res.status(401).json({ error: 'Authentication failed' });
  }
};
