import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert, useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Reminder, StorageService } from '../services/storageService';
import { MessagingService } from '../services/messagingService';
import { Trash2, CheckCircle2, MessageSquare, Clock, AlertTriangle } from 'lucide-react-native';

interface ReminderListProps {
  reminders: Reminder[];
  onDelete: (id: string) => void;
  onMarkDone: (id: string) => void;
}

export const ReminderList: React.FC<ReminderListProps> = ({ reminders, onDelete, onMarkDone }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();

  const CATEGORY_STYLES: Record<string, { emoji: string; color: string; iconBg: string; labelBg: string }> = {
    work: { emoji: '💼', color: '#3b82f6', iconBg: 'bg-blue-500', labelBg: 'bg-blue-500/10' },
    health: { emoji: '🏥', color: '#ef4444', iconBg: 'bg-red-500', labelBg: 'bg-red-500/10' },
    personal: { emoji: '📌', color: '#8b5cf6', iconBg: 'bg-aiPurple', labelBg: 'bg-aiPurple/10' },
    finance: { emoji: '💰', color: '#f59e0b', iconBg: 'bg-amber-500', labelBg: 'bg-amber-500/10' },
  };

  const handleWhatsAppSync = async (reminder: Reminder) => {
    try {
      const prefs = await StorageService.getPreferences(reminder.id); // Placeholder logic
      const message = `⏰ NoteWise Vault: ${reminder.title}\nTime: ${new Date(reminder.scheduledTime).toLocaleString()}`;
      await MessagingService.sendWhatsAppNotification('default', message);
    } catch (e) {
      console.error(e);
    }
  };

  const renderItem = ({ item }: { item: Reminder }) => {
    const style = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.personal;
    const isOverdue = item.scheduledTime < Date.now() && item.status === 'scheduled';
    const isDone = item.status === 'done';

    return (
      <View key={item.id} className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm'} rounded-[32px] mb-4 p-5 border`}>
        <View className="flex-row items-start justify-between mb-4">
          <View className="flex-row items-center flex-1">
            <View className={`w-12 h-12 rounded-[20px] ${style.iconBg} items-center justify-center mr-4 border border-white/20`} style={{
              shadowColor: style.color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8
            }}>
              <Text className="text-xl">{style.emoji}</Text>
            </View>
            <View className="flex-1 pr-2">
              <View className="flex-row items-center mb-1">
                <Text className={`text-[10px] font-black uppercase tracking-widest mr-3`} style={{ color: style.color }}>
                  {t(`categories.${item.category}`)}
                </Text>
                {isOverdue && (
                  <View className="bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20 flex-row items-center">
                    <AlertTriangle size={8} color="#ef4444" className="mr-1" />
                    <Text className="text-red-500 text-[8px] font-black uppercase tracking-tighter">Overdue</Text>
                  </View>
                )}
              </View>
              <Text 
                className={`text-lg font-bold leading-tight tracking-tight ${isDone ? (isDark ? 'text-aiSlate-600' : 'text-slate-300') : (isDark ? 'text-white' : 'text-slate-900')} ${isDone ? 'line-through' : ''}`}
                numberOfLines={2}
              >
                {item.title}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleWhatsAppSync(item)}
            className={`w-10 h-10 ${isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-100'} rounded-2xl items-center justify-center border`}
          >
            <MessageSquare size={16} color="#22c55e" />
          </TouchableOpacity>
        </View>

        <View className={`flex-row items-center justify-between border-t ${isDark ? 'border-white/5' : 'border-slate-50'} pt-4`}>
          <View className={`flex-row items-center ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} px-3 py-1.5 rounded-2xl border`}>
            <Clock size={12} color={isDark ? "#94a3b8" : "#64748b"} className="mr-2" />
            <Text className={`text-[10px] ${isDark ? 'text-aiSlate-400' : 'text-slate-600'} font-black uppercase tracking-widest`}>
              {new Date(item.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>

          <View className="flex-row items-center">
            {!isDone && (
              <TouchableOpacity
                onPress={() => onMarkDone(item.id)}
                className="h-10 px-5 bg-aiPurple rounded-[18px] items-center justify-center mr-3 border border-aiPurple-light/30 shadow-lg shadow-aiPurple/30"
              >
                <CheckCircle2 color="white" size={16} className="mr-2" />
                <Text className="text-white text-[10px] font-black uppercase tracking-widest">{t('dashboard.filters.done')}</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={() => onDelete(item.id)}
              className={`w-10 h-10 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'} rounded-[18px] items-center justify-center border`}
            >
              <Trash2 size={16} color={isDark ? "#f87171" : "#ef4444"} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={reminders}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      scrollEnabled={false}
      ListEmptyComponent={() => (
        <View className="items-center justify-center py-16 opacity-60">
          <View className="w-16 h-16 bg-slate-100 dark:bg-aiSlate-800 rounded-full items-center justify-center mb-4 border border-dashed border-slate-300 dark:border-white/10">
            <Text className="text-2xl">📪</Text>
          </View>
          <Text className="text-sm font-black text-aiSlate-500 uppercase tracking-widest">No alerts in Vault</Text>
        </View>
      )}
    />
  );
};
