import { Router } from 'express';

const authRouter = Router();

authRouter.post('/login', (req, res) => {
  res.json({ message: 'Login endpoint' });
});

export { authRouter };
