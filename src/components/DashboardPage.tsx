import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Alert, Modal, StatusBar } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StorageService, Reminder } from '../services/storageService';
import { NotificationService } from '../services/notificationService';
import { ReminderForm } from './ReminderForm';
import { ReminderList } from './ReminderList';
import { SettingsPage } from './SettingsPage';
import { VoiceInput } from './VoiceInput';
import { NLPParser, ParsedReminder } from '../services/nlpParser';
import { MessagingService } from '../services/messagingService';
import { CalendarService } from '../services/calendarService';

import { BlurView } from 'expo-blur';
import { LucideIcon, Mic, Plus, Settings, Trash2, CheckCircle2, Calendar, LayoutDashboard } from 'lucide-react-native';

interface DashboardPageProps {
  phone: string;
  onLogout: () => void;
}

/**
 * Main dashboard for the Client-Side AI Reminder app.
 * Orchestrates reminder creation, management, and settings.
 */
export const DashboardPage: React.FC<DashboardPageProps> = ({ phone, onLogout }) => {
  const { t } = useTranslation();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [filter, setFilter] = useState<Reminder['status'] | 'all'>('scheduled');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Generate an interactive timeline (14 days)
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

  const displayReminders = useMemo(() => {
    if (!selectedDate) return reminders;
    return reminders.filter((r) => {
      const d = new Date(r.scheduledTime);
      return d.toDateString() === selectedDate.toDateString();
    });
  }, [reminders, selectedDate]);

  // Load reminders on mount and whenever a change occurs
  const loadReminders = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await StorageService.getReminders(filter === 'all' ? undefined : filter);
      // Sort by scheduled time
      setReminders(data.sort((a, b) => a.scheduledTime - b.scheduledTime));
    } catch (error) {
      console.error('Failed to load reminders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadReminders();
    // Setup notifications permissions
    NotificationService.setup();
  }, [loadReminders]);

  const handleCreateReminder = async (text: string, manualTime?: Date, manualCategory?: string) => {
    try {
      const parsed = NLPParser.parse(text);
      const scheduledTime = manualTime || parsed.scheduledTime;
      const category = (manualCategory as Reminder['category']) || parsed.category;

      if (parsed.requiresConfirmation && !manualTime) {
        // High ambiguity - ask user to confirm or edit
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
    const id = await StorageService.saveReminder({
      title,
      scheduledTime: time,
      category,
      status: 'scheduled',
    });

    // Schedule native notification
    await NotificationService.schedule(id, `Reminder: ${title}`, `Scheduled for ${new Date(time).toLocaleTimeString()}`, new Date(time));
    
    // Sync to device calendar (Google Calendar bridge)
    await CalendarService.syncReminder(title, time);
    
    await loadReminders();
  };

  const handleDeleteReminder = async (id: string) => {
    Alert.alert(t('dashboard.delete_title'), t('dashboard.delete_confirmation'), [
      { text: t('dashboard.cancel'), style: 'cancel' },
      { 
        text: t('dashboard.delete'), 
        style: 'destructive',
        onPress: async () => {
          await StorageService.deleteReminder(id);
          await loadReminders();
        }
      }
    ]);
  };

  const handleMarkDone = async (id: string) => {
    await StorageService.updateReminderStatus(id, 'done');
    await loadReminders();
  };

  return (
    <SafeAreaView className="flex-1 bg-aiSlate-900">
      <StatusBar barStyle="light-content" />
      
      {/* Premium Header */}
      <View className="px-6 pt-10 pb-6 flex-row justify-between items-center">
        <View>
          <Text className="text-sm font-bold text-aiPurple-light uppercase tracking-[0.2em] mb-1">{t('dashboard.title')}</Text>
          <Text className="text-4xl font-black text-white tracking-tight">Vault</Text>
        </View>
        <TouchableOpacity 
          onPress={() => setIsSettingsVisible(true)}
          activeOpacity={0.7}
          className="w-14 h-14 bg-white/5 rounded-full items-center justify-center border border-white/10"
        >
          <Settings color="#8b5cf6" size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Statistics Cards with Glossy Effect */}
        <View className="px-6 py-4 flex-row justify-between">
          <View className="bg-aiPurple p-6 rounded-[32px] w-[48%] border border-aiPurple-light/30">
            <Text className="text-aiPurple-100 text-xs font-bold uppercase tracking-widest mb-3 leading-tight">{t('dashboard.scheduled')}</Text>
            <View className="flex-row items-baseline">
              <Text className="text-5xl font-black text-white leading-none">
                {reminders.filter(r => r.status === 'scheduled').length}
              </Text>
              <Text className="text-sm text-aiPurple-200 ml-2 font-bold tracking-wide">jobs</Text>
            </View>
          </View>
          
          <View className="bg-white/5 p-6 rounded-[32px] w-[48%] border border-white/10">
            <Text className="text-aiSlate-400 text-xs font-bold uppercase tracking-widest mb-3 leading-tight">{t('dashboard.completed')}</Text>
            <View className="flex-row items-baseline">
              <Text className="text-5xl font-black text-white leading-none">
                {reminders.filter(r => r.status === 'done').length}
              </Text>
              <Text className="text-sm text-aiSlate-500 ml-2 font-bold tracking-wide">done</Text>
            </View>
          </View>
        </View>

        {/* Dynamic Filter Section */}
        <View className="px-6 mt-6 mb-4">
          <View className="flex-row bg-white/5 p-1 rounded-3xl border border-white/5">
            {['scheduled', 'all', 'done'].map((btn) => (
              <TouchableOpacity
                key={btn}
                onPress={() => {
                  setFilter(btn as Reminder['status'] | 'all');
                  if (btn === 'all') setSelectedDate(null);
                }}
                activeOpacity={0.8}
                className={`flex-1 py-3 rounded-2xl items-center ${filter === btn ? 'bg-aiSlate-800 border border-white/10' : 'bg-transparent'}`}
              >
                <Text className={`capitalize text-[10px] font-black tracking-widest ${filter === btn ? 'text-white' : 'text-aiSlate-500'}`}>
                  {t(`dashboard.filters.${btn}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Timeline Component */}
        <View className="mb-8">
          <View className="px-6 flex-row justify-between items-center mb-3">
             <View className="flex-row items-center">
               <Calendar size={14} color="#64748b" className="mr-2" />
               <Text className="text-xs font-black text-aiSlate-400 uppercase tracking-[0.2em]">Timeline</Text>
             </View>
             {selectedDate && (
               <TouchableOpacity onPress={() => setSelectedDate(null)}>
                 <Text className="text-[10px] font-bold text-aiPurple-light bg-aiPurple/10 px-3 py-1.5 rounded-full uppercase tracking-widest border border-aiPurple-light/20">All Time</Text>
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
                  className={`items-center justify-center rounded-[24px] px-4 py-5 mr-3 border ${isSelected ? 'bg-aiPurple border-aiPurple-light/50' : (isToday ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/5')}`}
                >
                  <Text className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isSelected ? 'text-aiPurple-100' : 'text-aiSlate-500'}`}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text className={`text-2xl font-black ${isSelected ? 'text-white' : 'text-aiSlate-300'}`}>
                    {date.getDate()}
                  </Text>
                  {isToday && !isSelected && (
                    <View className="w-1.5 h-1.5 rounded-full bg-aiPurple-light mt-2" />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Main List Section */}
        <View className="px-6 pb-44">
          <View className="flex-row justify-between items-center mb-6 pl-2">
             <View className="flex-row items-center">
                <LayoutDashboard size={14} color="#64748b" className="mr-2" />
                <Text className="text-xs font-black text-aiSlate-400 uppercase tracking-[0.2em]">{selectedDate ? 'Filtered Tasks' : 'Upcoming'}</Text>
             </View>
             <View className="bg-aiPurple/10 px-3 py-1 rounded-full border border-aiPurple-light/20">
               <Text className="text-[10px] font-bold text-aiPurple-light">{displayReminders.length} Active</Text>
             </View>
          </View>
          
          {isLoading ? (
            <View className="items-center py-20">
              <ActivityIndicator color="#8b5cf6" size="large" />
            </View>
          ) : (
            <ReminderList 
              reminders={displayReminders} 
              onDelete={handleDeleteReminder} 
              onMarkDone={handleMarkDone}
            />
          )}
        </View>
      </ScrollView>

      {/* Premium Floating Navigation / Action Bar */}
      <View className="absolute bottom-10 left-6 right-6">
        <BlurView intensity={80} tint="dark" className="w-full h-20 rounded-[32px] border border-white/10 flex-row items-center px-4 overflow-hidden">
          <TouchableOpacity 
            onPress={() => setIsFormVisible(true)}
            activeOpacity={0.8}
            className="flex-1 h-14 bg-white/5 rounded-2xl flex-row items-center px-5"
          >
            <Mic color="#a78bfa" size={20} className="mr-3" />
            <Text className="text-white/60 font-bold tracking-wide text-base">{t('dashboard.new_reminder_placeholder')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => setIsFormVisible(true)}
            activeOpacity={0.8}
            className="w-14 h-14 bg-aiPurple rounded-2xl items-center justify-center ml-4 border border-aiPurple-light/30"
            style={{ shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 15 }}
          >
            <Plus color="white" size={30} />
          </TouchableOpacity>
        </BlurView>
      </View>

      {/* Forms & Modal */}

      <Modal visible={isFormVisible} animationType="slide" transparent={true}>
        <View className="flex-1 bg-aiSlate-900/95">
          <SafeAreaView className="flex-1">
            <ReminderForm 
              onCancel={() => setIsFormVisible(false)} 
              onSubmit={handleCreateReminder}
            />
            <View className="px-6 pb-10">
              <VoiceInput onReminder={(parsed: ParsedReminder) => handleCreateReminder(parsed.title)} />
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal visible={isSettingsVisible} animationType="fade" transparent={true}>
        <View className="flex-1 bg-aiSlate-900">
          <SafeAreaView className="flex-1">
            <View className="flex-row items-center px-6 py-6 border-b border-white/10">
             <TouchableOpacity onPress={() => setIsSettingsVisible(false)} className="bg-white/5 p-3 rounded-2xl border border-white/10">
                <Text className="text-aiPurple-light font-bold text-lg leading-none">←</Text>
             </TouchableOpacity>
             <Text className="text-2xl font-bold ml-6 text-white tracking-tight">{t('settings.title')}</Text>
            </View>
            <SettingsPage phone={phone} onLogout={onLogout} />
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};
