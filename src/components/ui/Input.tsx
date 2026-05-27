import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  required?: boolean;
}

export function Input({ label, error, hint, className = '', required, ...props }: InputProps) {
  return (
    <View className="gap-1.5">
      <Text className="text-sm font-semibold text-slate-700">
        {label}
        {required && <Text className="font-bold text-rose-500"> *</Text>}
      </Text>
      <TextInput
        {...props}
        placeholderTextColor="#94a3b8"
        className={[
          'rounded-xl border px-4 py-3.5 text-sm text-slate-900',
          error
            ? 'border-rose-300 bg-rose-50/50'
            : 'border-slate-200 bg-white',
          className,
        ].join(' ')}
        accessibilityLabel={label}
      />
      {hint && !error && <Text className="text-xs text-slate-400">{hint}</Text>}
      {error && <Text className="text-xs font-medium text-rose-600">{error}</Text>}
    </View>
  );
}
