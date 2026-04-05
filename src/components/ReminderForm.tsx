import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Platform, useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import DateTimePicker from '@react-native-community/datetimepicker';

interface ReminderFormProps {
  onCancel: () => void;
  onSubmit: (text: string, date?: Date, category?: string) => void;
}

/**
 * Smart form for creating reminders.
 * Supports quick NLP input and a traditional date/category picker secondary view.
 */
export const ReminderForm: React.FC<ReminderFormProps> = ({ onCancel, onSubmit }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState('personal');
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleQuickSubmit = () => {
    if (input.trim()) {
      onSubmit(input);
      setInput('');
    }
  };

  const handlePickerSubmit = () => {
    if (input.trim()) {
      onSubmit(input, date, category);
      setInput('');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShowTimePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const categories = [
    { id: 'personal', emoji: '📌', title: t('categories.personal') },
    { id: 'work', emoji: '💼', title: t('categories.work') },
    { id: 'health', emoji: '🏥', title: t('categories.health') },
    { id: 'finance', emoji: '💰', title: t('categories.finance') },
  ];

  return (
    <ScrollView className="px-6 py-10" contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Quick Input Section */}
      <View className="mb-8">
        <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-6`}>{t('form.title')}</Text>
        
        <View className="mb-6">
          <Text className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'} mb-2`}>{t('form.instructions.title')}</Text>
          <Text className={`text-xs ${isDark ? 'text-aiSlate-400' : 'text-slate-500'} leading-5`}>
            {t('form.instructions.example1')}{'\n'}
            {t('form.instructions.example2')}{'\n'}
            {t('form.instructions.example3')}
          </Text>
        </View>

        <TextInput
          placeholder={t('form.placeholder')}
          placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
          value={input}
          onChangeText={setInput}
          multiline
          numberOfLines={2}
          className={`w-full h-24 ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'} rounded-2xl px-4 py-4 text-lg border`}
          style={{ textAlignVertical: 'top' }}
          selectionColor="#8B5CF6"
        />
      </View>

      {/* Action Buttons */}
      {!showPicker ? (
        <View className="space-y-4">
          <TouchableOpacity
            onPress={handleQuickSubmit}
            disabled={!input.trim()}
            className={`w-full h-14 rounded-xl items-center justify-center ${!input.trim() ? (isDark ? 'bg-white/5' : 'bg-slate-200') : 'bg-aiPurple shadow-lg shadow-aiPurple/30'}`}
          >
            <Text className={`text-lg font-bold ${!input.trim() ? (isDark ? 'text-white/20' : 'text-slate-400') : 'text-white'}`}>{t('form.quick_create')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowPicker(true)}
            className={`w-full h-14 border ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white shadow-sm'} rounded-xl items-center justify-center`}
          >
            <Text className={`${isDark ? 'text-aiPurple-light' : 'text-aiPurple'} font-bold`}>{t('form.customize')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="space-y-8 animate-in fade-in slide-in-from-top-4">
          {/* Category Picker */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">{t('form.customize')}</Text>
            <View className="flex-row flex-wrap justify-between">
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  className={`w-[48%] h-14 rounded-xl border mb-3 flex-row items-center px-4 ${category === cat.id ? 'bg-aiPurple/10 border-aiPurple' : (isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm')}`}
                >
                  <Text className="text-xl mr-2">{cat.emoji}</Text>
                  <Text className={`font-bold ${category === cat.id ? (isDark ? 'text-aiPurple-light' : 'text-aiPurple') : (isDark ? 'text-aiSlate-400' : 'text-slate-500')}`}>
                    {cat.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date Picker */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">{t('settings.timezone')}</Text>
            {Platform.OS !== 'web' ? (
              <DateTimePicker
                value={date}
                mode="datetime"
                {...({ is24Hour: true } as any)}
                display="default"
                onChange={onDateChange}
                minimumDate={new Date()}
              />
            ) : (
              <TextInput
                value={date.toISOString().slice(0, 16)}
                onChangeText={(text) => setDate(new Date(text))}
                className="w-full h-12 bg-gray-50 border border-gray-200 rounded-xl px-4"
              />
            )}
          </View>

          <View className="pt-4 space-y-4">
            <TouchableOpacity
              onPress={handlePickerSubmit}
              disabled={!input.trim()}
              className={`w-full h-14 rounded-xl items-center justify-center ${!input.trim() ? (isDark ? 'bg-white/5' : 'bg-slate-200') : 'bg-aiPurple shadow-lg shadow-aiPurple/30'}`}
            >
              <Text className="text-white text-lg font-bold">{t('form.confirm')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowPicker(false)}
              className={`w-full h-14 border ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'} rounded-xl items-center justify-center`}
            >
              <Text className={`${isDark ? 'text-slate-400' : 'text-slate-500'} font-bold`}>{t('form.back')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        onPress={onCancel}
        className="mt-6 h-14 items-center justify-center"
      >
        <Text className="text-red-500 font-bold uppercase tracking-widest text-xs">{t('form.discard')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};
