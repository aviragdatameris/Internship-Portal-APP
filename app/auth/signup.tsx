import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useForm } from '@/hooks/useForm';
import { authApi, RegisterPayload } from '@/lib/api/auth';
import { getApiErrorMessage } from '@/lib/apiError';
import { UserRole } from '@/types/user';
import { AppHeader } from '@/components/layout/AppHeader';
import { AuthDivider } from '@/components/auth/AuthDivider';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { RegisterOtpForm } from '@/components/auth/RegisterOtpForm';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { login } = useAuth();
  const { values, errors, formError, isSubmitting, handleChange, handleSubmit, setFieldError, setFormError } =
    useForm({ fullName: '', email: '', phone: '', password: '' });

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [pendingRegister, setPendingRegister] = useState<RegisterPayload | null>(null);
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const onFormSubmit = handleSubmit(async (vals) => {
    const fullName = vals.fullName.trim();
    const email = vals.email.trim();
    let hasError = false;

    if (!fullName) {
      setFieldError('fullName', 'Full name is required');
      hasError = true;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('email', 'Enter a valid email address');
      hasError = true;
    }
    if (vals.password.length < 8) {
      setFieldError('password', 'Password must be at least 8 characters');
      hasError = true;
    }
    if (hasError) return;

    const payload: RegisterPayload = {
      fullName,
      email,
      password: vals.password,
      role: UserRole.INTERN,
      ...(vals.phone.trim() ? { phone: vals.phone.trim() } : {}),
    };

    try {
      const res = await authApi.requestRegisterOtp(payload);
      setPendingRegister(payload);
      setOtp('');
      setStep('otp');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(
        getApiErrorMessage(err, 'Registration failed. This email may already be in use.'),
        'error',
      );
      throw err;
    }
  });

  const onOtpSubmit = async () => {
    if (!pendingRegister) return;
    setFormError(null);
    if (otp.length !== 6) {
      setFormError('Enter the 6-digit code from your email.');
      return;
    }

    setIsVerifying(true);
    try {
      const { accessToken } = await authApi.verifyRegisterOtp({
        email: pendingRegister.email,
        otp,
      });
      login(accessToken);
      showToast('Account registered successfully! Welcome to InternHub.', 'success');
      router.replace('/');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid or expired verification code.');
      showToast(msg, 'error');
      setFormError(msg);
    } finally {
      setIsVerifying(false);
    }
  };

  const onResendOtp = async () => {
    if (!pendingRegister) return;
    setIsResending(true);
    setFormError(null);
    try {
      const res = await authApi.resendRegisterOtp(pendingRegister);
      setOtp('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not resend the code.'), 'error');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <AppHeader />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow px-5 py-6"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text className="self-start rounded-full border border-brand-100 bg-brand-50/80 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-700">
              Create account
            </Text>
            <Text className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950">
              One workspace for internship{' '}
              <Text className="text-brand-600">discovery and hiring</Text>.
            </Text>
            <Text className="mt-4 text-base leading-relaxed text-slate-600">
              Create a candidate profile to apply for engineering, design, and marketing
              internships at high-growth startups and tech companies.
            </Text>
          </View>

          <Card>
            <Text className="text-2xl font-black text-slate-950">
              {step === 'form' ? 'Create account' : 'Verify your email'}
            </Text>
            <Text className="mt-2 text-sm text-slate-600">
              {step === 'form' ? (
                <>
                  Already have an account?{' '}
                  <Link href="/auth/signin" asChild>
                    <Text className="font-bold text-brand-600">Sign in</Text>
                  </Link>
                </>
              ) : (
                'Check your inbox for the 6-digit verification code.'
              )}
            </Text>

            {formError && (
              <View
                className="mt-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3"
                accessibilityRole="alert"
              >
                <Text className="text-xs font-semibold text-rose-700">{formError}</Text>
              </View>
            )}

            {step === 'form' ? (
              <View className="mt-5 gap-4">
                <GoogleSignInButton
                  role={UserRole.INTERN}
                  disabled={isSubmitting}
                  onSuccess={async ({ accessToken, isNewUser }) => {
                    login(accessToken);
                    showToast(
                      isNewUser ? 'Account created with Google!' : 'Signed in with Google!',
                      'success',
                    );
                    router.replace('/');
                  }}
                />
                <AuthDivider />

                <Input
                  label="Full name"
                  value={values.fullName}
                  onChangeText={(v) => handleChange('fullName', v)}
                  autoCapitalize="words"
                  autoComplete="name"
                  placeholder="e.g. Alex Mercer"
                  error={errors.fullName}
                  required
                />
                <Input
                  label="Email address"
                  value={values.email}
                  onChangeText={(v) => handleChange('email', v)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="name@domain.com"
                  error={errors.email}
                  required
                />
                <Input
                  label="Phone number"
                  value={values.phone}
                  onChangeText={(v) => handleChange('phone', v)}
                  keyboardType="phone-pad"
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
                <Input
                  label="Password"
                  value={values.password}
                  onChangeText={(v) => handleChange('password', v)}
                  secureTextEntry
                  autoComplete="new-password"
                  hint="Minimum 8 characters"
                  placeholder="••••••••"
                  error={errors.password}
                  required
                />
                <Button title="Continue" size="lg" loading={isSubmitting} onPress={onFormSubmit} />
              </View>
            ) : (
              pendingRegister && (
                <View className="mt-5">
                  <RegisterOtpForm
                    email={pendingRegister.email}
                    otp={otp}
                    isSubmitting={isVerifying}
                    isResending={isResending}
                    onOtpChange={setOtp}
                    onSubmit={onOtpSubmit}
                    onResend={onResendOtp}
                    onBack={() => {
                      setStep('form');
                      setOtp('');
                      setFormError(null);
                    }}
                  />
                </View>
              )
            )}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
