import { Request, Response, NextFunction, type CookieOptions } from 'express';
import jwt from 'jsonwebtoken';
import { setting } from '../config';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const SESSION_COOKIE = 'dm_session';
export const SESSION_MS = 24 * 60 * 60 * 1000;

export const sessionCookie = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

const configuredSecret = setting('JWT_SECRET');
if (!configuredSecret) {
  throw new Error('JWT_SECRET is not set. Add a long random value to backend/.env and restart the server.');
}
const JWT_SECRET: string = configuredSecret;

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const prefix = `${SESSION_COOKIE}=`;
  const token = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Sign in and try again.' });
    return;
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as AuthenticatedRequest['user'];
    next();
  } catch {
    res.status(401).json({ error: 'Your session is invalid or has expired. Sign in again.' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
}

export function generateToken(user: { id: string; email: string; role: string }): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { algorithm: 'HS256', expiresIn: SESSION_MS / 1000 }
  );
}
