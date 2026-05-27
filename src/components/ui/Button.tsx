import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

const sizeClasses: Record<Size, { wrap: string; text: string }> = {
  sm: { wrap: 'py-2 px-3.5 rounded-lg', text: 'text-xs' },
  md: { wrap: 'py-2.5 px-4 rounded-xl', text: 'text-sm' },
  lg: { wrap: 'py-3.5 px-6 rounded-xl', text: 'text-base' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const sz = sizeClasses[size];

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        className={`overflow-hidden rounded-xl active:opacity-90 ${isDisabled ? 'opacity-50' : ''} ${className}`}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        <LinearGradient
          colors={['#ff571d', '#ff7340', '#e11d48']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className={`w-full items-center justify-center ${sz.wrap}`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className={`font-bold text-white ${sz.text}`}>{title}</Text>
          )}
        </LinearGradient>
      </Pressable>
    );
  }

  const variantClass =
    variant === 'secondary'
      ? 'border border-slate-200 bg-white'
      : 'bg-transparent';

  const textClass =
    variant === 'secondary' ? 'font-semibold text-slate-700' : 'font-semibold text-slate-600';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`items-center justify-center active:opacity-90 ${variantClass} ${sz.wrap} ${isDisabled ? 'opacity-50' : ''} ${className}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color="#475569" />
      ) : (
        <Text className={`${textClass} ${sz.text}`}>{title}</Text>
      )}
    </Pressable>
  );
}
