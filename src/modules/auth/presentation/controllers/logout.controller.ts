export const logout = async (req, res) => {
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
