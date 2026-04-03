import * as LocalAuthentication from 'expo-local-authentication';

interface BiometricResult {
  success: boolean;
  error?: string;
}

export async function hasBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && isEnrolled;
}

export async function authenticateBiometrics(reason = 'Authenticate to unlock AIReminder'): Promise<BiometricResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      fallbackLabel: 'Enter Passcode',
      disableDeviceFallback: false,
      cancelLabel: 'Cancel',
    });

    if (result.success) {
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getSupportedTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
  return await LocalAuthentication.supportedAuthenticationTypesAsync();
}
