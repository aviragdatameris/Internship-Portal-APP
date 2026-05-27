import React from 'react';
import { View, ViewProps } from 'react-native';

export function Card({ className = '', children, ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-3xl border border-slate-200/60 bg-white p-5 shadow-xl shadow-brand-100/30 sm:p-8 ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
