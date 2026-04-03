import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Platform } from 'react-native';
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
        <Text className="text-xl font-bold text-gray-900 mb-6">{t('form.title')}</Text>
        
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2">{t('form.instructions.title')}</Text>
          <Text className="text-xs text-gray-500 leading-5">
            {t('form.instructions.example1')}{'\n'}
            {t('form.instructions.example2')}{'\n'}
            {t('form.instructions.example3')}
          </Text>
        </View>

        <TextInput
          placeholder={t('form.placeholder')}
          value={input}
          onChangeText={setInput}
          multiline
          numberOfLines={2}
          className="w-full h-24 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-gray-900 text-lg"
          style={{ textAlignVertical: 'top' }}
        />
      </View>

      {/* Action Buttons */}
      {!showPicker ? (
        <View className="space-y-4">
          <TouchableOpacity
            onPress={handleQuickSubmit}
            disabled={!input.trim()}
            className={`w-full h-14 rounded-xl items-center justify-center ${!input.trim() ? 'bg-gray-300' : 'bg-indigo-600 shadow-lg shadow-indigo-300'}`}
          >
            <Text className="text-white text-lg font-bold">{t('form.quick_create')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowPicker(true)}
            className="w-full h-14 border border-gray-200 rounded-xl items-center justify-center"
          >
            <Text className="text-gray-600 font-semibold">{t('form.customize')}</Text>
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
                  className={`w-[48%] h-14 rounded-xl border mb-3 flex-row items-center px-4 ${category === cat.id ? 'bg-indigo-50 border-indigo-500' : 'bg-white border-gray-200'}`}
                >
                  <Text className="text-xl mr-2">{cat.emoji}</Text>
                  <Text className={`font-semibold ${category === cat.id ? 'text-indigo-700' : 'text-gray-600'}`}>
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
              className={`w-full h-14 rounded-xl items-center justify-center ${!input.trim() ? 'bg-gray-300' : 'bg-green-600 shadow-lg shadow-green-300'}`}
            >
              <Text className="text-white text-lg font-bold">{t('form.confirm')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowPicker(false)}
              className="w-full h-14 border border-gray-200 rounded-xl items-center justify-center"
            >
              <Text className="text-gray-600 font-semibold">{t('form.back')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        onPress={onCancel}
        className="mt-6 h-14 items-center justify-center"
      >
        <Text className="text-red-500 font-semibold">{t('form.discard')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};
