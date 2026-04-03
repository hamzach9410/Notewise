import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAIStore } from '@store/aiStore';

export default function AIStatusBadge() {
  const aiStore = useAIStore();
  const isLoaded = aiStore.isModelLoaded;
  const isLoading = aiStore.isModelLoading;

  if (isLoaded) {
    return (
      <View className="bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full flex-row items-center">
        <View className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2" />
        <Text className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider">AI Local</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="bg-aiPurple/10 border border-aiPurple/20 px-2.5 py-1 rounded-full flex-row items-center">
        <View className="w-1.5 h-1.5 rounded-full bg-aiPurple animate-pulse mr-2" />
        <Text className="text-[10px] text-aiPurple font-bold uppercase tracking-wider">Loading AI Model...</Text>
      </View>
    );
  }

  return (
    <Pressable className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 rounded-full flex-row items-center">
      <Ionicons name="sparkles-outline" size={12} color="#71717A" />
      <Text className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider ml-1.5">Configure AI</Text>
    </Pressable>
  );
}
