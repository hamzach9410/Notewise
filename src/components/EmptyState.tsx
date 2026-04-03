import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon, title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Animated.View entering={FadeInUp} className="flex-1 items-center justify-center p-12 space-y-4">
      <View className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-full items-center justify-center border border-zinc-200 dark:border-zinc-700">
        <Ionicons name={icon} size={48} color="#71717A" />
      </View>
      <View className="items-center">
        <Text className="text-xl font-bold text-zinc-900 dark:text-zinc-50 text-center">{title}</Text>
        <Text className="text-zinc-500 dark:text-zinc-400 text-center mt-2 leading-tight">
          {subtitle}
        </Text>
      </View>
      {actionLabel && onAction && (
        <Pressable 
          onPress={onAction}
          className="bg-primary px-8 py-3 rounded-full mt-4 flex-row items-center border border-primary/20"
        >
          <Ionicons name="add" size={20} color="white" />
          <Text className="text-white font-bold ml-2">{actionLabel}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}
