import type { Request, Response } from 'express';

export const logout = async (_req: Request, res: Response) => {
  // Invalidar sesión en la base de datos

  res.clearCookie(process.env.COOKIE_NAME || 'sessionId', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.json({
    message: 'Sesión cerrada',
  });
};
