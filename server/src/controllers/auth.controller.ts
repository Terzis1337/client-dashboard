import type { CookieOptions, Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { signToken, TOKEN_TTL_SECONDS } from '../lib/jwt';
import { AUTH_COOKIE } from '../middleware/auth';
import { isProduction } from '../config/env';

// httpOnly: JavaScript can't read the token, which protects it from XSS.
// In production the frontend and API live on different domains, so the
// cookie needs SameSite=None + Secure to be sent cross-site.
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
};

function setAuthCookie(res: Response, user: { id: string; role: 'ADMIN' | 'USER' }) {
  const token = signToken({ sub: user.id, role: user.role });
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: TOKEN_TTL_SECONDS * 1000 });
}

export async function register(req: Request, res: Response) {
  const user = await authService.register(req.body);
  setAuthCookie(res, user);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const user = await authService.login(req.body);
  setAuthCookie(res, user);
  res.json({ user });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
  res.status(204).end();
}

export async function me(req: Request, res: Response) {
  const user = await authService.getUserById(req.user!.id);
  res.json({ user });
}
