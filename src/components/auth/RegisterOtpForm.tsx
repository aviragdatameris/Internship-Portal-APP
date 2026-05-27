import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface RegisterOtpFormProps {
  email: string;
  otp: string;
  isSubmitting: boolean;
  isResending: boolean;
  onOtpChange: (value: string) => void;
  onSubmit: () => void;
  onResend: () => void;
  onBack: () => void;
}

export function RegisterOtpForm({
  email,
  otp,
  isSubmitting,
  isResending,
  onOtpChange,
  onSubmit,
  onResend,
  onBack,
}: RegisterOtpFormProps) {
  return (
    <View className="gap-4">
      <View className="rounded-xl border border-brand-100 bg-brand-50/80 px-4 py-3.5">
        <Text className="text-sm leading-5 text-slate-700">
          We sent a 6-digit code to <Text className="font-bold text-slate-900">{email}</Text>. Enter
          it below to verify your email and create your account.
        </Text>
      </View>

      <Input
        label="Verification code"
        value={otp}
        onChangeText={(v) => onOtpChange(v.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="000000"
        required
      />

      <Button title="Verify email" size="lg" loading={isSubmitting} onPress={onSubmit} />
      <Button title="Resend code" variant="secondary" loading={isResending} onPress={onResend} />
      <Pressable onPress={onBack}>
        <Text className="text-center text-xs font-semibold text-slate-500">Back to registration</Text>
      </Pressable>
    </View>
  );
}
