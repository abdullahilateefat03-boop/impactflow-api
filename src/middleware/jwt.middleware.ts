import { Request, Response, NextFunction } from 'express';
import { authService } from '../auth/auth.service';

export interface AuthRequest extends Request {
  user?: { sub: string; authMethod: 'wallet' };
}

export function jwtGuard(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = authService.verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: (error as Error).message });
  }
}
