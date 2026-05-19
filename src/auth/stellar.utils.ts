import { Keypair, StrKey } from 'stellar-sdk';

export function validateStellarPublicKey(publicKey: string): boolean {
  return StrKey.isValidEd25519PublicKey(publicKey);
}

export function verifyStellarSignature(message: string, signature: string, publicKey: string): boolean {
  const keypair = Keypair.fromPublicKey(publicKey);
  const signatureBuffer = Buffer.from(signature, 'base64');
  const messageBuffer = Buffer.from(message, 'utf8');

  try {
    return keypair.verify(messageBuffer, signatureBuffer);
  } catch (error) {
    return false;
  }
}
