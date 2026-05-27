import React from 'react';
import { Text, View } from 'react-native';

export function AuthDivider() {
  return (
    <View className="relative py-2">
      <View className="absolute inset-0 flex-row items-center">
        <View className="h-px flex-1 bg-slate-200" />
      </View>
      <View className="flex-row justify-center">
        <Text className="bg-white px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          or
        </Text>
      </View>
    </View>
  );
}
