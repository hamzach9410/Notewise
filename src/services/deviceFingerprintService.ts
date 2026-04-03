import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * Generate a unique device fingerprint for this installation.
 * This remains on-device and is used for local identity.
 */
export async function getDeviceFingerprint(): Promise<string> {
  const components = [
    Device.modelName || 'unknown',
    Device.osName || 'unknown',
    Device.osVersion || 'unknown',
    Device.totalMemory?.toString() || 'unknown',
    Platform.OS,
  ];
  
  const combined = components.join('|');
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    combined
  );
  
  return hash;
}

/**
 * Derive an encryption key from a phone number and device fingerprint.
 * This key is used for symmetric encryption of local data.
 */
export async function deriveEncryptionKey(phoneNumber: string, fingerprint: string): Promise<string> {
  const combined = phoneNumber + fingerprint;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    combined
  );
  
  return hash;
}
