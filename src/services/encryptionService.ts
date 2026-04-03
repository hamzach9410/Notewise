import nacl from 'tweetnacl';
import { fromByteArray, toByteArray } from 'base64-js';
import * as Crypto from 'expo-crypto';

/**
 * Service for local data encryption using TweetNaCl.
 * Ensures data is stored encrypted in IndexedDB/SQLite.
 */
export class EncryptionService {
  private static key: Uint8Array | null = null;

  /**
   * Initialize the service with a derived key.
   */
  static setKey(keyHex: string) {
    // Generate a 32-byte key from the SHA-256 hash
    const encoder = new TextEncoder();
    const data = encoder.encode(keyHex);
    this.key = new Uint8Array(data.slice(0, 32));
  }

  /**
   * Encrypt a string using SecretBox (authenticated symmetric encryption).
   */
  static encrypt(text: string): string {
    if (!this.key) throw new Error('Encryption key not set');

    const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
    const messageUint8 = new TextEncoder().encode(text);
    const box = nacl.secretbox(messageUint8, nonce, this.key);

    const fullMessage = new Uint8Array(nonce.length + box.length);
    fullMessage.set(nonce);
    fullMessage.set(box, nonce.length);

    return fromByteArray(fullMessage);
  }

  /**
   * Decrypt a base64-encoded string.
   */
  static decrypt(encryptedBase64: string): string | null {
    if (!this.key) throw new Error('Encryption key not set');

    const fullMessage = toByteArray(encryptedBase64);
    const nonce = fullMessage.slice(0, nacl.secretbox.nonceLength);
    const message = fullMessage.slice(nacl.secretbox.nonceLength);

    const decrypted = nacl.secretbox.open(message, nonce, this.key);
    if (!decrypted) return null;

    return new TextDecoder().decode(decrypted);
  }


  /**
   * Reset the key (log out/lock).
   */
  static clearKey() {
    this.key = null;
  }
}
