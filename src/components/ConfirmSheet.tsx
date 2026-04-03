import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';

interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmSheet({ visible, title, message, confirmLabel, onConfirm, onCancel }: ConfirmSheetProps) {
  const snapPoints = useMemo(() => ['30%'], []);
  if (!visible) return null;

  return (
    <BottomSheet 
      snapPoints={snapPoints}
      backgroundStyle={{ backgroundColor: '#FCFAFA' }} // Light theme confirmation
      handleIndicatorStyle={{ backgroundColor: '#A1A1AA' }}
    >
      <View className="px-8 pb-8 flex-1 justify-between">
        <View className="items-center mt-2">
          <Ionicons name="warning-outline" size={32} color="#EF4444" />
          <Text className="text-xl font-bold text-zinc-900 mt-2">{title}</Text>
          <Text className="text-zinc-500 text-center mt-2 leading-tight px-4">{message}</Text>
        </View>

        <View className="flex-row space-x-4">
          <Pressable 
            onPress={onCancel}
            className="flex-1 bg-zinc-100 rounded-xl py-4 items-center border border-zinc-200"
          >
            <Text className="text-zinc-600 font-bold">Cancel</Text>
          </Pressable>
          <Pressable 
            onPress={onConfirm}
            className="flex-1 bg-red-500 rounded-xl py-4 items-center border border-red-600"
          >
            <Text className="text-white font-bold">{confirmLabel}</Text>
          </Pressable>
        </View>
      </View>
    </BottomSheet>
  );
}
