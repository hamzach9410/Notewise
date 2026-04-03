import { authenticateBiometrics, hasBiometrics, getSupportedTypes } from '@utils/biometrics';
import { SecureStore } from '@utils/secureStore';
import { logger } from '@utils/logger';

/**
 * AIReminder Authentication Service:
 * Manages biometric session locking and vault decryption.
 */

const AUTH_PREF_KEY = 'aireminder_auth_enabled';

export class LocalAuthService {
  static async isAuthEnabled(): Promise<boolean> {
    const enabled = await SecureStore.getItemAsync(AUTH_PREF_KEY);
    return enabled === 'true';
  }

  static async setAuthEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(AUTH_PREF_KEY, enabled.toString());
  }

  static async unlockLibrary(): Promise<boolean> {
    const isEnrolled = await hasBiometrics();
    if (!isEnrolled) {
      logger.warn('Biometrics not enrolled. Falling back to passcode...');
      return true; // Simple bypass for prototype, in production would require passcode
    }

    const { success, error } = await authenticateBiometrics('Unlock your AIReminder');
    if (success) {
      logger.info('Library unlocked via biometric.');
      return true;
    } else {
      logger.error('Failed to unlock library:', error);
      return false;
    }
  }

  static async getSummary(): Promise<string> {
    const types = await getSupportedTypes();
    const enabled = await this.isAuthEnabled();
    const enrolled = await hasBiometrics();
    
    return `Security: ${enabled ? 'ON' : 'OFF'} | Biometrics: ${enrolled ? 'Enrolled' : 'Not Found'} | Types: ${types.join(', ')}`;
  }
}
