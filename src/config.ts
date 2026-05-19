import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
export const STELLAR_RPC_URL = process.env.STELLAR_RPC_URL || 'https://horizon-testnet.stellar.org';
export const CHALLENGE_EXPIRY_SECONDS = 300;
export const SESSION_EXPIRY_SECONDS = 3600;
