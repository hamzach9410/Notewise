import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Alert, Modal, StatusBar, useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StorageService, Reminder } from '../services/storageService';
import { NotificationService } from '../services/notificationService';
import { ReminderForm } from './ReminderForm';
import { ReminderList } from './ReminderList';
import { SettingsPage } from './SettingsPage';
import { VoiceInput } from './VoiceInput';
import { NLPParser, ParsedReminder } from '../services/nlpParser';
import { CalendarService } from '../services/calendarService';

import { BlurView } from 'expo-blur';
import { LucideIcon, Mic, Plus, Settings, Calendar, LayoutDashboard, Bell } from 'lucide-react-native';

interface DashboardPageProps {
  phone: string;
  onLogout: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ phone, onLogout }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [filter, setFilter] = useState<Reminder['status'] | 'all'>('scheduled');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const timelineDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    for (let i = -1; i <= 12; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, []);

  const loadReminders = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await StorageService.getReminders(filter === 'all' ? undefined : filter);
      setReminders(data.sort((a, b) => a.scheduledTime - b.scheduledTime));
    } catch (error) {
      console.error('Failed to load reminders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadReminders();
    NotificationService.setup();
  }, [loadReminders]);

  // Grouped reminders for the "Today" section
  const groupedReminders = useMemo(() => {
    const today = new Date().toDateString();
    const todayReminders = reminders.filter(r => new Date(r.scheduledTime).toDateString() === today);
    const upcomingReminders = reminders.filter(r => {
      const d = new Date(r.scheduledTime);
      return d.toDateString() !== today && d.getTime() > Date.now();
    });
    
    return { today: todayReminders, upcoming: upcomingReminders };
  }, [reminders]);

  const displayReminders = useMemo(() => {
    if (!selectedDate) return reminders;
    return reminders.filter((r) => new Date(r.scheduledTime).toDateString() === selectedDate.toDateString());
  }, [reminders, selectedDate]);

  const handleCreateReminder = async (text: string, manualTime?: Date, manualCategory?: string) => {
    try {
      const parsed = NLPParser.parse(text);
      const scheduledTime = manualTime || parsed.scheduledTime;
      const category = (manualCategory as Reminder['category']) || parsed.category;

      if (parsed.requiresConfirmation && !manualTime) {
        Alert.alert(
          t('form.confirm'),
          `Set: "${parsed.title}"\nFor: ${scheduledTime.toLocaleString()}\nCategory: ${t(`categories.${category}`)}?`,
          [
            { text: t('form.back'), style: 'cancel', onPress: () => setIsFormVisible(true) },
            { 
              text: t('form.confirm'), 
              onPress: async () => {
                await saveReminder(parsed.title, scheduledTime.getTime(), category);
                setIsFormVisible(false);
              }
            }
          ]
        );
      } else {
        await saveReminder(parsed.title, scheduledTime.getTime(), category);
        setIsFormVisible(false);
      }
    } catch (error) {
      console.error('Creation error:', error);
      Alert.alert('Error', 'Failed to schedule reminder.');
    }
  };

  const saveReminder = async (title: string, time: number, category: Reminder['category']) => {
    const id = await StorageService.saveReminder({ title, scheduledTime: time, category, status: 'scheduled' });
    await NotificationService.schedule(id, `Reminder: ${title}`, `Scheduled for ${new Date(time).toLocaleTimeString()}`, new Date(time));
    await CalendarService.syncReminder(title, time);
    await loadReminders();
  };

  const handleDeleteReminder = async (id: string) => {
    Alert.alert(t('dashboard.delete_title'), t('dashboard.delete_confirmation'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { text: t('dashboard.delete'), style: 'destructive', onPress: async () => { await StorageService.deleteReminder(id); await loadReminders(); } }
    ]);
  };

  const handleMarkDone = async (id: string) => {
    await StorageService.updateReminderStatus(id, 'done');
    await loadReminders();
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-aiSlate-900' : 'bg-slate-50'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {/* Premium Header - Improved Alignment */}
      <View className="px-6 pt-12 pb-6 flex-row justify-between items-center">
        <View>
          <Text className={`text-[10px] font-black ${isDark ? 'text-aiPurple-light' : 'text-aiPurple'} uppercase tracking-[0.3em] mb-1`}>{t('dashboard.title')}</Text>
          <Text className={`text-4xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>Vault</Text>
        </View>
        <TouchableOpacity 
          onPress={() => setIsSettingsVisible(true)}
          activeOpacity={0.7}
          className={`w-14 h-14 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} rounded-[20px] items-center justify-center border`}
        >
          <Settings color={isDark ? "#a78bfa" : "#8b5cf6"} size={22} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Statistics Cards - Premium Alignment */}
        <View className="px-6 py-4 flex-row justify-between">
          <View className="bg-aiPurple p-6 rounded-[32px] w-[48%] border border-aiPurple-light/30 shadow-2xl shadow-aiPurple/40">
            <Text className="text-aiPurple-100 text-[10px] font-black uppercase tracking-widest mb-3">{t('dashboard.scheduled')}</Text>
            <View className="flex-row items-baseline">
              <Text className="text-5xl font-black text-white">{groupedReminders.today.length + groupedReminders.upcoming.length}</Text>
              <Text className="text-xs text-aiPurple-200 ml-2 font-bold">jobs</Text>
            </View>
          </View>
          
          <View className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} p-6 rounded-[32px] w-[48%] border`}>
            <Text className={`${isDark ? 'text-aiSlate-400' : 'text-slate-500'} text-[10px] font-black uppercase tracking-widest mb-3`}>{t('dashboard.completed')}</Text>
            <View className="flex-row items-baseline">
              <Text className={`text-5xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{reminders.filter(r => r.status === 'done').length}</Text>
              <Text className={`text-xs ${isDark ? 'text-aiSlate-500' : 'text-slate-400'} ml-2 font-bold`}>done</Text>
            </View>
          </View>
        </View>

        {/* Timeline Component - Standardized */}
        <View className="my-8">
          <View className="px-6 flex-row justify-between items-center mb-4">
             <View className="flex-row items-center">
               <Calendar size={14} color="#64748b" className="mr-2" />
               <Text className="text-[10px] font-black text-aiSlate-400 uppercase tracking-[0.2em]">Timeline</Text>
             </View>
             {selectedDate && (
               <TouchableOpacity onPress={() => setSelectedDate(null)} className="bg-aiPurple/10 px-3 py-1 rounded-full border border-aiPurple/20">
                 <Text className="text-[10px] font-black text-aiPurple uppercase tracking-widest">Clear Filter</Text>
               </TouchableOpacity>
             )}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24 }}>
            {timelineDates.map((date, index) => {
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedDate(date)}
                  activeOpacity={0.7}
                  className={`items-center justify-center rounded-[24px] px-5 py-6 mr-3 border ${isSelected ? 'bg-aiPurple border-aiPurple-light/50 shadow-xl shadow-aiPurple/30' : (isToday ? (isDark ? 'bg-white/10 border-white/20' : 'bg-white border-slate-200 shadow-sm') : (isDark ? 'bg-transparent border-white/5' : 'bg-slate-100/50 border-slate-200/50'))}`}
                >
                  <Text className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isSelected ? 'text-aiPurple-100' : 'text-aiSlate-500'}`}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text className={`text-2xl font-black ${isSelected ? 'text-white' : (isDark ? 'text-aiSlate-300' : 'text-slate-800')}`}>
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Today Section - USER Request */}
        {!selectedDate && groupedReminders.today.length > 0 && (
          <View className="px-6 mb-8">
            <View className="flex-row items-center mb-4 ml-1">
              <View className="w-2 h-2 rounded-full bg-aiPurple mr-3 shadow-lg shadow-aiPurple" />
              <Text className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">{t('dashboard.today') || 'Today'}</Text>
            </View>
            <View className={`p-1 rounded-[32px] ${isDark ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200 shadow-sm'} border`}>
              <ReminderList 
                reminders={groupedReminders.today} 
                onDelete={handleDeleteReminder} 
                onMarkDone={handleMarkDone}
              />
            </View>
          </View>
        )}

        {/* Regular List Section */}
        <View className="px-6">
          <View className="flex-row items-center mb-4 ml-1">
            <LayoutDashboard size={14} color="#64748b" className="mr-3" />
            <Text className={`text-[10px] font-black ${isDark ? 'text-aiSlate-400' : 'text-slate-500'} uppercase tracking-[0.2em]`}>
              {selectedDate ? 'Filtered Tasks' : (groupedReminders.today.length > 0 ? 'Upcoming' : 'All Tasks')}
            </Text>
          </View>
          
          {isLoading ? (
            <ActivityIndicator color="#8b5cf6" size="large" className="mt-10" />
          ) : (
            <ReminderList 
              reminders={selectedDate ? displayReminders : groupedReminders.upcoming} 
              onDelete={handleDeleteReminder} 
              onMarkDone={handleMarkDone}
            />
          )}
          
          {(!selectedDate && groupedReminders.today.length === 0 && groupedReminders.upcoming.length === 0) && (
            <View className="items-center py-20">
              <Text className="text-aiSlate-500 font-bold italic tracking-wide">No alerts found in the Vault.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Bar - Glassmorphism */}
      <View className="absolute bottom-10 left-6 right-6">
        <BlurView intensity={80} tint={isDark ? "dark" : "light"} className={`w-full h-20 rounded-[32px] border ${isDark ? 'border-white/10' : 'border-slate-200'} flex-row items-center px-4 overflow-hidden shadow-2xl`}>
          <TouchableOpacity 
            onPress={() => setIsFormVisible(true)}
            activeOpacity={0.8}
            className={`flex-1 h-14 ${isDark ? 'bg-white/5' : 'bg-slate-100'} rounded-2xl flex-row items-center px-6`}
          >
            <Mic color={isDark ? "#a78bfa" : "#8b5cf6"} size={20} className="mr-3" />
            <Text className={`${isDark ? 'text-white/40' : 'text-slate-400'} font-bold tracking-wide text-base`}>{t('dashboard.new_reminder_placeholder')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => setIsFormVisible(true)}
            activeOpacity={0.8}
            className="w-14 h-14 bg-aiPurple rounded-2xl items-center justify-center ml-4 border border-aiPurple-light/30 shadow-2xl shadow-aiPurple/40"
          >
            <Plus color="white" size={28} />
          </TouchableOpacity>
        </BlurView>
      </View>

      {/* Modals */}
      <Modal visible={isFormVisible} animationType="slide" transparent={true}>
        <View className={`flex-1 ${isDark ? 'bg-aiSlate-900/98' : 'bg-white'}`}>
          <SafeAreaView className="flex-1">
            <ReminderForm onCancel={() => setIsFormVisible(false)} onSubmit={handleCreateReminder} />
            <View className="px-6 pb-12">
              <VoiceInput onReminder={(p) => handleCreateReminder(p.title)} />
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal visible={isSettingsVisible} animationType="fade" transparent={true}>
        <View className={`flex-1 ${isDark ? 'bg-aiSlate-900' : 'bg-slate-50'}`}>
          <SafeAreaView className="flex-1">
            <View className={`flex-row items-center px-6 pt-6 pb-4 border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
              <TouchableOpacity onPress={() => setIsSettingsVisible(false)} className={`w-12 h-12 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} rounded-xl border items-center justify-center`}>
                <Text className={`${isDark ? 'text-aiPurple-light' : 'text-aiPurple'} font-bold text-xl`}>←</Text>
              </TouchableOpacity>
              <Text className={`text-2xl font-black ml-6 ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>{t('settings.title')}</Text>
            </View>
            <SettingsPage phone={phone} onLogout={onLogout} />
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};
