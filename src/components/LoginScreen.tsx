import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { getDeviceFingerprint, deriveEncryptionKey } from '../services/deviceFingerprintService';
import { EncryptionService } from '../services/encryptionService';
import { StorageService } from '../services/storageService';
import { SecureStore } from '../utils/secureStore';
import * as LocalAuthentication from 'expo-local-authentication';

interface LoginScreenProps {
  onLogin: (phone: string) => void;
}

/**
 * Local-only authentication screen.
 * Handles PIN entry, biometric verification, and encryption key derivation.
 */
export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    setIsBiometricSupported(hasHardware && isEnrolled);
  };

  const handleLogin = async () => {
    if (phone.length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }

    if (pin.length < 4) {
      Alert.alert('Invalid PIN', 'PIN must be at least 4 digits.');
      return;
    }

    try {
      const pinKey = `reminder_app_pin_${phone}`;
      const fingerprintKey = `reminder_app_fingerprint_${phone}`;
      
      const storedPin = await SecureStore.getItemAsync(pinKey);
      const fingerprint = await getDeviceFingerprint();

      if (isRegistering) {
        // Register new user locally
        await SecureStore.setItemAsync(pinKey, pin);
        await SecureStore.setItemAsync(fingerprintKey, fingerprint);
        
        // Derive and set encryption key
        const encryptionKey = await deriveEncryptionKey(phone, fingerprint);
        EncryptionService.setKey(encryptionKey);
        
        onLogin(phone);
      } else {
        // Verify existing user locally
        if (storedPin === pin) {
          const encryptionKey = await deriveEncryptionKey(phone, fingerprint);
          EncryptionService.setKey(encryptionKey);
          onLogin(phone);
        } else {
          Alert.alert('Error', 'Invalid PIN. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Authentication Error', 'Could not verify local identity.');
    }
  };

  const handleBiometricAuth = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity',
        fallbackLabel: 'Use PIN',
      });

      if (result.success && phone) {
        // For biometrics to work properly as an auth mechanism, we still need 
        // the phone number to retrieve the fingerprint and derive the key.
        const fingerprint = await getDeviceFingerprint();
        const encryptionKey = await deriveEncryptionKey(phone, fingerprint);
        EncryptionService.setKey(encryptionKey);
        onLogin(phone);
      }
    } catch (error) {
      console.error('Biometric error:', error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-aiSlate-900">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="px-6 py-10">
          
          <View className="items-center mb-12 mt-8">
            <View className="w-20 h-20 bg-aiPurple/20 rounded-full items-center justify-center mb-6 border border-aiPurple/30" style={{
              shadowColor: '#8b5cf6',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.5,
              shadowRadius: 20,
              elevation: 10,
            }}>
              <Text className="text-3xl">🛡️</Text>
            </View>
            <Text className="text-4xl font-bold text-white tracking-tight mb-2">AIReminder</Text>
            <Text className="text-aiSlate-500 text-center text-base px-8">
              Zero-knowledge architecture. {'\n'}Your data never leaves this device.
            </Text>
          </View>

          <View className="bg-aiSlate-900 p-8 rounded-4xl border border-white/10 space-y-6" style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 20 },
              shadowOpacity: 0.4,
              shadowRadius: 30,
              elevation: 15,
            }}>
            <View>
              <Text className="text-xs font-bold text-aiSlate-500 uppercase tracking-wider mb-2 ml-1">Phone Identifier</Text>
              <View className="flex-row items-center bg-aiSlate-900 border border-white/10 rounded-2xl h-14 px-4">
                <Text className="text-aiSlate-500 mr-3 text-lg opacity-70">📞</Text>
                <TextInput
                  placeholder="e.g., +1 234 567 890"
                  placeholderTextColor="#64748b"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  className="flex-1 text-white text-base h-full"
                  selectionColor="#8b5cf6"
                />
              </View>
            </View>

            <View>
              <Text className="text-xs font-bold text-aiSlate-500 uppercase tracking-wider mb-2 ml-1">Local Passcode</Text>
              <View className="flex-row items-center bg-aiSlate-900 border border-white/10 rounded-2xl h-14 px-4">
                <Text className="text-aiSlate-500 mr-3 text-lg opacity-70">🔒</Text>
                <TextInput
                  placeholder="4-10 digits"
                  placeholderTextColor="#64748b"
                  value={pin}
                  onChangeText={setPin}
                  keyboardType="number-pad"
                  secureTextEntry={true}
                  maxLength={10}
                  className="flex-1 text-white text-base h-full tracking-[0.25em]"
                  selectionColor="#8b5cf6"
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              activeOpacity={0.8}
              className="w-full h-14 mt-4 bg-aiPurple rounded-2xl flex-row items-center justify-center"
              style={{
                shadowColor: '#8b5cf6',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.4,
                shadowRadius: 15,
                elevation: 10,
              }}
            >
              <Text className="text-white text-lg font-bold mr-2 tracking-wide">
                {isRegistering ? 'Initialize Vault' : 'Unlock Vault'}
              </Text>
              <Text className="text-white opacity-80 text-lg">➔</Text>
            </TouchableOpacity>

            {isBiometricSupported && !isRegistering && (
              <TouchableOpacity
                onPress={handleBiometricAuth}
                activeOpacity={0.7}
                className="w-full h-14 border border-white/10 rounded-2xl flex-row items-center justify-center mt-2 bg-white/5"
              >
                <Text className="text-aiPurple-light mr-3 text-lg opacity-90">☝️</Text>
                <Text className="text-aiPurple-light font-semibold text-base tracking-wide">Use Biometrics</Text>
              </TouchableOpacity>
            )}
          </View>

          <View className="mt-10 flex-row justify-center pb-10">
            <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
              <Text className="text-aiSlate-500 text-sm">
                {isRegistering ? 'Already have a secure vault? ' : 'New to AIReminder? '}
                <Text className="text-aiPurple-light font-bold">
                  {isRegistering ? 'Unlock' : 'Initialize'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
          
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
