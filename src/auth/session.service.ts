import crypto from 'crypto';
import { ChallengeRecord, SessionRecord } from './types';
import { CHALLENGE_EXPIRY_SECONDS, SESSION_EXPIRY_SECONDS } from '../config';

class SessionService {
  private challenges = new Map<string, ChallengeRecord>();
  private sessions = new Map<string, SessionRecord>();

  constructor() {
    setInterval(() => this.cleanupExpired(), 60_000).unref();
  }

  createChallenge(publicKey: string): ChallengeRecord {
    const challenge = `ImpactFlow wallet authentication for ${publicKey} at ${new Date().toISOString()} - ${crypto.randomBytes(16).toString('hex')}`;
    const expiresAt = Date.now() + CHALLENGE_EXPIRY_SECONDS * 1000;

    const record: ChallengeRecord = {
      publicKey,
      challenge,
      expiresAt,
    };

    this.challenges.set(publicKey, record);
    return record;
  }

  getChallenge(publicKey: string): ChallengeRecord | undefined {
    const record = this.challenges.get(publicKey);
    if (!record) return undefined;
    if (record.expiresAt < Date.now()) {
      this.challenges.delete(publicKey);
      return undefined;
    }
    return record;
  }

  deleteChallenge(publicKey: string): void {
    this.challenges.delete(publicKey);
  }

  createSession(publicKey: string, token: string): SessionRecord {
    const issuedAt = Date.now();
    const expiresAt = issuedAt + SESSION_EXPIRY_SECONDS * 1000;
    const record: SessionRecord = { token, publicKey, issuedAt, expiresAt };
    this.sessions.set(token, record);
    return record;
  }

  getSession(token: string): SessionRecord | undefined {
    const session = this.sessions.get(token);
    if (!session) return undefined;
    if (session.expiresAt < Date.now()) {
      this.sessions.delete(token);
      return undefined;
    }
    return session;
  }

  revokeSession(token: string): void {
    this.sessions.delete(token);
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [key, value] of this.challenges.entries()) {
      if (value.expiresAt < now) {
        this.challenges.delete(key);
      }
    }
    for (const [key, value] of this.sessions.entries()) {
      if (value.expiresAt < now) {
        this.sessions.delete(key);
      }
    }
  }
}

export const sessionService = new SessionService();
