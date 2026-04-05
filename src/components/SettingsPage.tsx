import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert, Platform, useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService, Preferences } from '../services/storageService';
import { voiceService } from '../services/voiceService';
import * as Notifications from 'expo-notifications';
import { Bell, Globe, LogOut, Trash2, Music } from 'lucide-react-native';

interface SettingsPageProps {
  phone: string;
  onLogout: () => void;
}

const LANGUAGES = [
  { label: 'English (US)', value: 'en' },
  { label: 'اردو (Urdu)', value: 'ur' },
  { label: 'हिंदी (Hindi)', value: 'hi' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ phone, onLogout }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t, i18n } = useTranslation();
  const [preferences, setPreferences] = useState<Preferences>(StorageService.defaultPreferences(phone));

  // NoteWise curated sounds (mapped to system defaults for now for maximum stability)
  const [systemSounds] = useState<{title: string, url: string}[]>([
    { title: 'NoteWise Crystal', url: 'default' },
    { title: 'NoteWise Pulsar', url: 'default' },
    { title: 'NoteWise Horizon', url: 'default' },
  ]);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const stored = await StorageService.getPreferences(phone);
      if (stored) {
        setPreferences(stored);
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

  const handleSoundSelect = (sound: any) => {
    handleUpdatePreference({ 
      notificationSoundUri: sound.url,
      notificationSoundTitle: sound.title 
    });
  };

  const handleClearAll = async () => {
    Alert.alert(t('settings.clear_all'), t('settings.delete_all_confirm'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { text: t('settings.delete_all_btn'), style: 'destructive', onPress: async () => { await StorageService.deleteAllReminders(); await Notifications.cancelAllScheduledNotificationsAsync(); } }
    ]);
  };

  const confirmLogout = () => {
    Alert.alert(t('settings.logout'), t('settings.logout_confirm'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { text: t('settings.logout'), style: 'destructive', onPress: onLogout }
    ]);
  };

  return (
    <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
      {/* Notifications Section */}
      <View className="mb-10">
        <View className="flex-row items-center mb-6 ml-1">
          <Bell size={14} color="#64748b" className="mr-3" />
          <Text className="text-[10px] font-black text-aiSlate-500 uppercase tracking-[0.2em]">{t('settings.notifications_header')}</Text>
        </View>
        
        <View className={`flex-row items-center justify-between mb-4 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-[32px] border`}>
          <View className="flex-1 mr-4">
            <Text className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>{t('settings.push_notifications')}</Text>
            <Text className={`${isDark ? 'text-aiSlate-400' : 'text-slate-500'} text-xs leading-relaxed`}>{t('settings.push_notifications_desc')}</Text>
          </View>
          <Switch 
            value={preferences.notificationSound}
            onValueChange={(val) => handleUpdatePreference({ notificationSound: val })}
            trackColor={{ false: isDark ? '#334155' : '#cbd5e1', true: '#8b5cf6' }}
            thumbColor={Platform.OS === 'android' ? (preferences.notificationSound ? '#ffffff' : '#f1f5f9') : undefined}
          />
        </View>

        {/* Tone Picker - NoteWise Curated */}
        {Platform.OS === 'android' && (
          <View className={`p-6 rounded-[32px] ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} border`}>
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>{t('settings.system_sound') || 'Alert Sound'}</Text>
                <Text className={`${isDark ? 'text-aiPurple-light' : 'text-aiPurple'} text-xs font-bold`}>{preferences.notificationSoundTitle || 'Default System Tone'}</Text>
              </View>
              <Music size={20} color={isDark ? "#a78bfa" : "#8b5cf6"} />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
              {systemSounds.map((sound, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleSoundSelect(sound)}
                  className={`mr-3 px-5 py-3 rounded-2xl border ${preferences.notificationSoundUri === sound.url ? 'bg-aiPurple border-aiPurple/50 shadow-lg' : (isDark ? 'bg-transparent border-white/10' : 'bg-slate-50 border-slate-200')}`}
                >
                  <Text className={`text-[10px] font-black uppercase tracking-widest ${preferences.notificationSoundUri === sound.url ? 'text-white' : (isDark ? 'text-aiSlate-400' : 'text-slate-500')}`}>
                    {sound.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Language & Timezone Section */}
      <View className="mb-10">
        <View className="flex-row items-center mb-6 ml-1">
          <Globe size={14} color="#64748b" className="mr-3" />
          <Text className="text-[10px] font-black text-aiSlate-500 uppercase tracking-[0.2em]">{t('settings.language')}</Text>
        </View>
        
        <View className={`mb-4 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-[32px] border`}>
          <Text className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'} mb-6`}>{t('settings.language')}</Text>
          <View className="flex-row flex-wrap">
            {LANGUAGES.map((lang) => (
              <TouchableOpacity 
                key={lang.value}
                onPress={() => handleUpdatePreference({ language: lang.value })}
                className={`mr-3 mb-3 px-6 py-4 rounded-2xl border ${preferences.language === lang.value ? 'bg-aiPurple border-aiPurple/50 shadow-xl shadow-aiPurple/30' : (isDark ? 'bg-transparent border-white/10' : 'bg-slate-50 border-slate-200')}`}
              >
                <Text className={`text-sm font-black tracking-wide ${preferences.language === lang.value ? 'text-white' : (isDark ? 'text-aiSlate-400' : 'text-slate-500')}`}>
                  {lang.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-[32px] border flex-row items-center justify-between`}>
          <View>
            <Text className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>{t('settings.timezone')}</Text>
            <Text className={`${isDark ? 'text-aiPurple-light' : 'text-aiPurple'} font-black text-sm uppercase tracking-widest`}>{preferences.timezone}</Text>
          </View>
          <View className="bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
            <Text className="text-green-500 text-[8px] font-black uppercase tracking-tighter">Auto-Sync</Text>
          </View>
        </View>
      </View>

      {/* Account Section */}
      <View className="mb-12">
        <View className="flex-row items-center mb-6 ml-1">
          <LogOut size={14} color="#64748b" className="mr-3" />
          <Text className="text-[10px] font-black text-aiSlate-500 uppercase tracking-[0.2em]">{t('settings.account_header')}</Text>
        </View>
        
        <TouchableOpacity 
          onPress={confirmLogout}
          className={`bg-transparent p-6 rounded-[28px] flex-row items-center justify-center border ${isDark ? 'border-white/20' : 'border-slate-300'} mb-6`}
        >
          <Text className={`${isDark ? 'text-white' : 'text-slate-900'} font-black tracking-widest uppercase text-sm`}>{t('settings.logout')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleClearAll}
          className="bg-red-500/10 p-6 rounded-[28px] flex-row items-center justify-center border border-red-500/20"
        >
          <Trash2 size={16} color="#ef4444" className="mr-3" />
          <Text className="text-red-500 font-black tracking-widest uppercase text-sm">{t('settings.clear_all')}</Text>
        </TouchableOpacity>
      </View>

      <View className="items-center pb-12">
        <Text className="text-[10px] text-aiSlate-500 text-center leading-relaxed font-black uppercase tracking-[0.15em] opacity-60">
          NoteWise Vault v1.1.0{'\n'}
          <Text className="text-green-400">●</Text> ENCRYPTED HARDWARE ACCESS
        </Text>
      </View>
    </ScrollView>
  );
};
