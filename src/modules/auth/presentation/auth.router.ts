import { Router } from 'express';

const authRouter = Router();

authRouter.post('/login', (_req, res) => {
  res.json({ message: 'Login endpoint' });
});

export { authRouter };
