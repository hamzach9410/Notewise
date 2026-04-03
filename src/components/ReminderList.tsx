import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Reminder, StorageService } from '../services/storageService';
import { MessagingService } from '../services/messagingService';

interface ReminderListProps {
  reminders: Reminder[];
  onDelete: (id: string) => void;
  onMarkDone: (id: string) => void;
}

const CATEGORY_STYLES: Record<string, { emoji: string; bg: string; text: string; iconBg: string }> = {
  work: { emoji: '💼', bg: 'bg-aiBlue-light/10', text: 'text-aiBlue-dark', iconBg: 'bg-aiBlue' },
  health: { emoji: '🏥', bg: 'bg-red-50', text: 'text-red-600', iconBg: 'bg-red-500' },
  personal: { emoji: '📌', bg: 'bg-aiPurple-light/10', text: 'text-aiPurple-dark', iconBg: 'bg-aiPurple' },
  finance: { emoji: '💰', bg: 'bg-amber-50', text: 'text-amber-700', iconBg: 'bg-amber-500' },
};

/**
 * High-performance list for displaying reminders.
 * Categorized and sorted with quick-action sync buttons for WhatsApp/Email.
 */
export const ReminderList: React.FC<ReminderListProps> = ({ reminders, onDelete, onMarkDone }) => {
  const { t } = useTranslation();

  const handleWhatsAppSync = async (reminder: Reminder) => {
    try {
      const prefs = await StorageService.getPreferences('default');
      if (!prefs?.phoneNumber) {
        Alert.alert(t('dashboard.setup_required'), t('dashboard.whatsapp_setup_desc'));
        return;
      }
      const message = `⏰ AIReminder: ${reminder.title}\nTime: ${new Date(reminder.scheduledTime).toLocaleString()}`;
      await MessagingService.sendWhatsAppNotification(prefs.phoneNumber, message);
    } catch (e) {
      console.error(e);
    }
  };

  const handleEmailSync = async (reminder: Reminder) => {
    try {
      const prefs = await StorageService.getPreferences('default');
      if (!prefs?.email) {
        Alert.alert(t('dashboard.setup_required'), t('dashboard.email_setup_desc'));
        return;
      }
      await MessagingService.sendEmailNotification(
        prefs.email, 
        `Reminder: ${reminder.title}`, 
        `Your reminder for ${new Date(reminder.scheduledTime).toLocaleString()} is ready.`
      );
    } catch (e) {
      console.error(e);
    }
  };

  const renderItem = ({ item }: { item: Reminder }) => {
    const style = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.personal;
    const isOverdue = item.scheduledTime < Date.now() && item.status === 'scheduled';

    return (
      <View key={item.id} className="bg-white/5 rounded-[32px] mb-5 p-6 border border-white/10" style={{
        shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 8
      }}>
        <View className="flex-row items-start justify-between mb-5">
          <View className="flex-row items-center flex-1">
            <View className={`w-14 h-14 rounded-[20px] ${style.iconBg} items-center justify-center mr-4 opacity-90`} style={{
              shadowColor: item.category === 'personal' ? '#8b5cf6' : '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8
            }}>
              <Text className="text-2xl">{style.emoji}</Text>
            </View>
            <View className="flex-1 pr-2">
              <View className="flex-row items-center mb-1.5">
                <Text className={`text-[10px] font-bold uppercase tracking-widest ${style.text} mr-2 opacity-90`}>
                  {t(`categories.${item.category}`)}
                </Text>
                {isOverdue && (
                  <View className="bg-red-500/20 px-2.5 py-1 rounded-full border border-red-500/30">
                    <Text className="text-red-400 text-[9px] font-black uppercase tracking-widest">{t('dashboard.overdue')}</Text>
                  </View>
                )}
              </View>
              <Text 
                className={`text-xl font-bold leading-tight tracking-tight ${item.status === 'done' ? 'text-aiSlate-500 line-through' : 'text-white'}`}
                numberOfLines={2}
              >
                {item.title}
              </Text>
            </View>
          </View>

          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={() => handleWhatsAppSync(item)}
              activeOpacity={0.7}
              className="w-12 h-12 bg-green-500/10 rounded-[20px] items-center justify-center border border-green-500/20"
            >
              <Text className="text-xl">💬</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row items-center justify-between border-t border-white/5 pt-5">
          <View className="flex-row items-center bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <Text className="text-sm mr-2 opacity-80">🕒</Text>
            <Text className="text-xs text-aiSlate-300 font-semibold tracking-wide">
              {new Date(item.scheduledTime).toLocaleString([], { 
                weekday: 'short', month: 'short', day: 'numeric', 
                hour: '2-digit', minute: '2-digit' 
              })}
            </Text>
          </View>

          <View className="flex-row items-center">
            {item.status === 'scheduled' && (
              <TouchableOpacity
                onPress={() => onMarkDone(item.id)}
                activeOpacity={0.7}
                className="px-6 h-10 bg-aiPurple rounded-xl items-center justify-center mr-3 border border-aiPurple-light/30"
                style={{ shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 }}
              >
                <Text className="text-white text-xs font-bold tracking-widest uppercase px-1">{t('dashboard.filters.done')}</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={() => onDelete(item.id)}
              activeOpacity={0.6}
              className="w-10 h-10 bg-red-500/10 rounded-xl items-center justify-center border border-red-500/20"
            >
               <Text className="text-red-400 font-black text-lg">×</Text>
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
        <View className="items-center justify-center py-20 bg-white/5 rounded-4xl border border-white/5 border-dashed mt-4">
          <View className="w-20 h-20 bg-aiSlate-800 rounded-full items-center justify-center mb-6 border border-white/10" style={{ shadowColor: '#000', shadowOffset: { width:0, height:10 }, shadowOpacity:0.3, shadowRadius:15 }}>
            <Text className="text-4xl opacity-80">📭</Text>
          </View>
          <Text className="text-2xl font-bold text-white tracking-tight">{t('dashboard.empty.title')}</Text>
          <Text className="text-sm text-aiSlate-500 mt-3 text-center px-10 leading-relaxed">
            {t('dashboard.empty.description')}
          </Text>
        </View>
      )}
    />
  );
};
