import { Link, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useForm } from '@/hooks/useForm';
import { authApi } from '@/lib/api/auth';
import { getApiErrorMessage } from '@/lib/apiError';
import { AppHeader } from '@/components/layout/AppHeader';
import { AuthDivider } from '@/components/auth/AuthDivider';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { UserRole } from '@/types/user';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { login, user } = useAuth();
  const { values, formError, isSubmitting, handleChange, handleSubmit } = useForm({
    email: '',
    password: '',
  });

  useEffect(() => {
    if (user) router.replace('/');
  }, [user, router]);

  const onSubmit = handleSubmit(async (vals) => {
    try {
      const { accessToken } = await authApi.login(vals);
      login(accessToken);
      showToast('Signed in successfully!', 'success');
      // Dashboard screens — next phase; stay on home for now
      router.replace('/');
    } catch (err) {
      showToast(
        getApiErrorMessage(err, 'Authentication failed. Please verify your credentials.'),
        'error',
      );
      throw err;
    }
  });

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
              Welcome back
            </Text>
            <Text className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950">
              Pick up your internship workflow{' '}
              <Text className="text-brand-600">where you left off</Text>.
            </Text>
            <Text className="mt-4 text-base leading-relaxed text-slate-600">
              Access your secure candidate hub to view pending applications, update your portfolio,
              and connect with verified hiring pipelines.
            </Text>
          </View>

          <Card>
            <Text className="text-2xl font-black text-slate-950">Sign in</Text>
            <Text className="mt-2 text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" asChild>
                <Text className="font-bold text-brand-600">Create one</Text>
              </Link>
            </Text>

            {formError && (
              <View
                className="mt-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3"
                accessibilityRole="alert"
              >
                <Text className="text-xs font-semibold text-rose-700">{formError}</Text>
              </View>
            )}

            <View className="mt-5 gap-4">
              <GoogleSignInButton
                role={UserRole.INTERN}
                disabled={isSubmitting}
                onSuccess={async ({ accessToken }) => {
                  login(accessToken);
                  showToast('Signed in with Google!', 'success');
                  router.replace('/');
                }}
              />
              <AuthDivider />

              <Input
                label="Account Email"
                value={values.email}
                onChangeText={(v) => handleChange('email', v)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="e.g. name@domain.com"
                required
              />
              <View>
                <Input
                  label="Password"
                  value={values.password}
                  onChangeText={(v) => handleChange('password', v)}
                  secureTextEntry
                  autoComplete="password"
                  placeholder="••••••••"
                  required
                />
                <Pressable className="mt-2 self-end">
                  <Text className="text-xs font-semibold text-brand-600">Forgot password?</Text>
                </Pressable>
              </View>
              <Button title="Sign in" size="lg" loading={isSubmitting} onPress={onSubmit} />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
