import jwt from 'jsonwebtoken';
import { JWT_SECRET, SESSION_EXPIRY_SECONDS } from '../config';
import { sessionService } from './session.service';
import { verifyStellarSignature, validateStellarPublicKey } from './stellar.utils';
import { JwtUser } from './types';

class AuthService {
  requestChallenge(publicKey: string) {
    if (!validateStellarPublicKey(publicKey)) {
      throw new Error('Invalid Stellar public key');
    }
    return sessionService.createChallenge(publicKey);
  }

  verifySignature(publicKey: string, signature: string) {
    if (!validateStellarPublicKey(publicKey)) {
      throw new Error('Invalid Stellar public key');
    }

    const challenge = sessionService.getChallenge(publicKey);
    if (!challenge) {
      throw new Error('Challenge expired or does not exist');
    }

    const isValid = verifyStellarSignature(challenge.challenge, signature, publicKey);
    if (!isValid) {
      throw new Error('Signature verification failed');
    }

    sessionService.deleteChallenge(publicKey);

    const payload: JwtUser = {
      sub: publicKey,
      authMethod: 'wallet',
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: SESSION_EXPIRY_SECONDS,
    });

    sessionService.createSession(publicKey, token);

    return {
      token,
      expiresIn: SESSION_EXPIRY_SECONDS,
      publicKey,
    };
  }

  verifyToken(token: string) {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as JwtUser;
      const session = sessionService.getSession(token);
      if (!session) {
        throw new Error('Session expired');
      }
      return payload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  revokeToken(token: string) {
    sessionService.revokeSession(token);
  }
}

export const authService = new AuthService();
