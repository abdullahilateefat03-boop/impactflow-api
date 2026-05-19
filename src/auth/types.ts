export interface ChallengeRecord {
  publicKey: string;
  challenge: string;
  expiresAt: number;
}

export interface SessionRecord {
  token: string;
  publicKey: string;
  issuedAt: number;
  expiresAt: number;
}

export interface JwtUser {
  sub: string;
  authMethod: 'wallet';
  iat?: number;
  exp?: number;
}
