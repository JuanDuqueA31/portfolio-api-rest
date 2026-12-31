import type { Request, Response } from 'express';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: Number(process.env.SESSION_MAX_AGE),
};

export const login = async (_req: Request, res: Response): Promise<Response> => {
  // Validar credenciales
  // Crear sesión en la base de datos
  const sessionId = 'ID_DE_SESION_GENERADO';

  res.cookie(process.env.COOKIE_NAME || 'sessionId', sessionId, cookieOptions);

  return res.json({
    message: 'Inicio de sesión exitoso',
  });
};
