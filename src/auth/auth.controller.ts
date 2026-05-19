import express, { Request, Response } from 'express';
import { authService } from './auth.service';
import { jwtGuard, AuthRequest } from '../middleware/jwt.middleware';

const router = express.Router();

router.post('/challenge', (req: Request, res: Response) => {
  const { publicKey } = req.body;
  if (!publicKey) {
    return res.status(400).json({ error: 'publicKey is required' });
  }

  try {
    const challenge = authService.requestChallenge(publicKey);
    res.json({ publicKey, challenge: challenge.challenge, expiresAt: challenge.expiresAt });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.post('/verify', (req: Request, res: Response) => {
  const { publicKey, signature } = req.body;
  if (!publicKey || !signature) {
    return res.status(400).json({ error: 'publicKey and signature are required' });
  }

  try {
    const authResult = authService.verifySignature(publicKey, signature);
    res.json(authResult);
  } catch (error) {
    res.status(401).json({ error: (error as Error).message });
  }
});

router.get('/me', jwtGuard, (req: AuthRequest, res: Response) => {
  res.json({ publicKey: req.user?.sub, authMethod: req.user?.authMethod });
});

router.post('/logout', jwtGuard, (req: AuthRequest, res: Response) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  authService.revokeToken(token);
  res.json({ status: 'logged out' });
});

export default router;
