import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, interpolateColor, useReducedMotion } from 'react-native-reanimated';

interface ShimmerBoxProps {
  width: string;
  height: string;
  borderRadius: string;
  style?: any;
}

export default function ShimmerBox({ width, height, borderRadius, style }: ShimmerBoxProps) {
  const progress = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    progress.value = withRepeat(withTiming(1, { duration: 1500 }), -1, true);
  }, [reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: reducedMotion 
      ? '#D4D4D8' // static zinc-300
      : interpolateColor(
          progress.value,
          [0, 1],
          ['#F4F4F5', '#E4E4E7'] // Light mode zinc-100 to zinc-200
        ),
  }));

  // Re-map for dark mode would typically use the theme context
  // This simple implementation uses neutral gray for universal shimmer
  return (
    <Animated.View 
      className={`${width} ${height} ${borderRadius} bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50`}
      style={[animatedStyle, style]}
    />
  );
}
