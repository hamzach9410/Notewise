import React from 'react';
import { View, TextInput, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export default function SearchBar({ value, onChangeText, onClear, placeholder = "Search notes, tags, or notebooks...", autoFocus = false }: SearchBarProps) {
  const isWeb = Platform.OS === 'web';
  const containerStyle = isWeb ? "w-full focus-within:ring-2 focus-within:ring-primary/50 transition-all shadow-sm" : "w-full";

  return (
    <View className={`bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl flex-row items-center px-4 h-12 ${containerStyle}`}>
      <Ionicons name="search-outline" size={20} color="#71717A" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#71717A"
        className="flex-1 ml-3 text-zinc-900 dark:text-zinc-50 text-base py-0"
        autoFocus={autoFocus}
        returnKeyType="search"
        accessibilityRole="search"
        accessibilityLabel="Search through your library"
      />
      {value.length > 0 && (
        <Pressable onPress={onClear} className="ml-2">
          <Ionicons name="close-circle" size={20} color="#A1A1AA" />
        </Pressable>
      )}
    </View>
  );
}
