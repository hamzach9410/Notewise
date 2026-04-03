import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService, Preferences } from '../services/storageService';
import { voiceService } from '../services/voiceService';
import * as Notifications from 'expo-notifications';

interface SettingsPageProps {
  phone: string;
  onLogout: () => void;
}

const LANGUAGES = [
  { label: 'English (US)', value: 'en' },
  { label: 'اردو (Urdu)', value: 'ur' },
  { label: 'हिंदी (Hindi)', value: 'hi' },
];

/**
 * Settings screen for managing user preferences and app behavior.
 * Supports timezone changes, notification sound toggles, and system default sound selection.
 */
export const SettingsPage: React.FC<SettingsPageProps> = ({ phone, onLogout }) => {
  const { t, i18n } = useTranslation();
  const [preferences, setPreferences] = useState<Preferences>(StorageService.defaultPreferences(phone));

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const stored = await StorageService.getPreferences(phone);
      if (stored) {
        setPreferences(stored);
        // Sync voice service language
        voiceService.setLanguage(stored.language || 'en-US');
      }
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const handleUpdatePreference = async (updates: Partial<Preferences>) => {
    const newPrefs = { ...preferences, ...updates };
    setPreferences(newPrefs);
    try {
      await StorageService.savePreferences(newPrefs);
      if (updates.language) {
        voiceService.setLanguage(updates.language);
        i18n.changeLanguage(updates.language);
        await AsyncStorage.setItem('settings_language', updates.language);
      }
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  };

  const handleClearAll = async () => {
    Alert.alert(t('settings.clear_all'), t('settings.delete_all_confirm'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { 
        text: t('settings.delete_all_btn'), 
        style: 'destructive',
        onPress: async () => {
          await StorageService.deleteAllReminders();
          await Notifications.cancelAllScheduledNotificationsAsync();
        }
      }
    ]);
  };

  const confirmLogout = () => {
    Alert.alert(t('settings.logout'), t('settings.logout_confirm'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { text: t('settings.logout'), style: 'destructive', onPress: onLogout }
    ]);
  };

  return (
    <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false}>
      <View className="mb-10">
        <Text className="text-xs font-black text-aiSlate-500 uppercase tracking-widest mb-6">{t('settings.notifications_header')}</Text>
        
        <View className="flex-row items-center justify-between mb-4 bg-white/5 p-5 rounded-3xl border border-white/10">
          <View className="flex-1 mr-4">
            <Text className="text-lg font-bold text-white mb-1">{t('settings.push_notifications')}</Text>
            <Text className="text-aiSlate-400 text-xs leading-relaxed">{t('settings.push_notifications_desc')}</Text>
          </View>
          <Switch 
            value={preferences.notificationSound}
            onValueChange={(val) => handleUpdatePreference({ notificationSound: val })}
            trackColor={{ false: '#334155', true: '#8b5cf6' }}
            thumbColor={Platform.OS === 'android' ? (preferences.notificationSound ? '#a78bfa' : '#94a3b8') : undefined}
          />
        </View>

        <View className="flex-row items-center justify-between bg-white/5 p-5 rounded-3xl border border-white/10">
          <View className="flex-1 mr-4">
            <Text className="text-lg font-bold text-white mb-1">{t('settings.system_sound')}</Text>
            <Text className="text-aiSlate-400 text-xs leading-relaxed">{t('settings.system_sound_desc')}</Text>
          </View>
          <Switch 
            value={preferences.useSystemSound}
            onValueChange={(val) => handleUpdatePreference({ useSystemSound: val })}
            trackColor={{ false: '#334155', true: '#8b5cf6' }}
            thumbColor={Platform.OS === 'android' ? (preferences.useSystemSound ? '#a78bfa' : '#94a3b8') : undefined}
          />
        </View>
      </View>

      <View className="mb-10">
        <Text className="text-xs font-black text-aiSlate-500 uppercase tracking-widest mb-6">{t('settings.language')}</Text>
        
        <View className="mb-4 bg-white/5 p-5 rounded-3xl border border-white/10">
          <Text className="text-lg font-bold text-white mb-4">{t('settings.language')}</Text>
          <View className="flex-row flex-wrap">
            {LANGUAGES.map((lang) => (
              <TouchableOpacity 
                key={lang.value}
                onPress={() => handleUpdatePreference({ language: lang.value })}
                activeOpacity={0.7}
                className={`mr-3 mb-3 px-5 py-3 rounded-2xl border ${preferences.language === lang.value ? 'bg-aiPurple border-aiPurple/50 shadow-lg shadow-aiPurple/30' : 'bg-transparent border-white/10'}`}
              >
                <Text className={`text-sm font-bold tracking-wide ${preferences.language === lang.value ? 'text-white' : 'text-aiSlate-400'}`}>
                  {lang.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="bg-white/5 p-5 rounded-3xl border border-white/10 flex-row items-center justify-between">
          <View>
            <Text className="text-lg font-bold text-white mb-1">{t('settings.timezone')}</Text>
            <Text className="text-aiPurple-light font-semibold text-sm">{preferences.timezone}</Text>
          </View>
        </View>
      </View>

      <View className="mb-12">
        <Text className="text-xs font-black text-aiSlate-500 uppercase tracking-widest mb-6">{t('settings.account_header')}</Text>
        
        <TouchableOpacity 
          onPress={confirmLogout}
          activeOpacity={0.8}
          className="bg-transparent p-5 rounded-3xl flex-row items-center justify-center border border-white/20 mb-4"
        >
          <Text className="text-white font-bold tracking-wide text-lg">{t('settings.logout')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleClearAll}
          activeOpacity={0.8}
          className="bg-red-500/10 p-5 rounded-3xl flex-row items-center justify-center border border-red-500/30"
          style={{ shadowColor: '#ef4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 }}
        >
          <Text className="text-red-400 font-bold tracking-wide text-lg">{t('settings.clear_all')}</Text>
        </TouchableOpacity>
      </View>

      <View className="items-center pb-32">
        <Text className="text-xs text-aiSlate-500 text-center leading-relaxed tracking-widest">
          AIReminder v1.1.0{'\n'}
          <Text className="text-green-400">●</Text> Encryption: ACTIVE (TweetNaCl)
        </Text>
      </View>
    </ScrollView>
  );
};
