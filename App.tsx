import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StatusBar, Text, TouchableOpacity } from 'react-native';
import './src/theme/global.css';
import { LoginScreen } from './src/components/LoginScreen';
import { DashboardPage } from './src/components/DashboardPage';
import { EncryptionService } from './src/services/encryptionService';
import { SecureStore } from './src/utils/secureStore';
import { initI18n } from './src/i18n';
import { BackgroundTaskManager } from './src/services/backgroundTaskManager';
import { NotificationService } from './src/services/notificationService';

/**
 * Basic Error Boundary for catching rendering errors and preventing hard crashes.
 */
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#fef2f2' }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#991b1b', marginBottom: 10 }}>Oops!</Text>
          <Text style={{ textAlign: 'center', color: '#7f1d1d', marginBottom: 20 }}>
            Something went wrong with AIReminder.
          </Text>
          <TouchableOpacity 
            onPress={() => this.setState({ hasError: false })}
            style={{ backgroundColor: '#991b1b', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}


// Core Application Entry Point

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);

  useEffect(() => {
    // Initial bootstrap: Check if session can be restored (unlocked)
    initI18n().then(() => bootstrap());
    
    // Register global headless tasks
    BackgroundTaskManager.register();
    NotificationService.requestPermissions();
  }, []);

  const bootstrap = async () => {
    try {
      setIsLoading(true);
      // Check for existing phone number to guide user to PIN screen
      const lastPhone = await SecureStore.getItemAsync('last_used_phone');
      if (lastPhone) {
        setPhoneNumber(lastPhone);
      }
    } catch (e) {
      console.error('Bootstrap error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (phone: string) => {
    setPhoneNumber(phone);
    setIsLoggedIn(true);
    SecureStore.setItemAsync('last_used_phone', phone);
  };

  const handleLogout = () => {
    console.log('Logging out, clearing encryption keys...');
    EncryptionService.clearKey();
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'white' }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <View style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" />
        {isLoggedIn && phoneNumber ? (
          <DashboardPage phone={phoneNumber} onLogout={handleLogout} />
        ) : (
          <LoginScreen onLogin={handleLogin} />
        )}
      </View>
    </ErrorBoundary>
  );
}
