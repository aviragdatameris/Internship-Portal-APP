import { Ionicons } from '@expo/vector-icons';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { authApi } from '@/lib/api/auth';
import { getApiErrorMessage } from '@/lib/apiError';
import { getGoogleClientId, isGoogleAuthEnabled } from '@/lib/googleAuth';
import { useToast } from '@/contexts/ToastContext';
import { UserRole } from '@/types/user';

WebBrowser.maybeCompleteAuthSession();

export interface GoogleSignInResult {
  accessToken: string;
  isNewUser: boolean;
  role: UserRole;
}

interface GoogleSignInButtonProps {
  role?: UserRole;
  onSuccess: (result: GoogleSignInResult) => void | Promise<void>;
  disabled?: boolean;
}

export function GoogleSignInButton({
  role = UserRole.INTERN,
  onSuccess,
  disabled = false,
}: GoogleSignInButtonProps) {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const clientId = getGoogleClientId();

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId,
    selectAccount: true,
  });

  useEffect(() => {
    if (response?.type !== 'success') {
      if (response?.type === 'error') {
        showToast('Google sign-in was cancelled or failed.', 'error');
      }
      return;
    }

    const idToken =
      response.params?.id_token ??
      response.authentication?.idToken ??
      null;

    if (!idToken) {
      showToast('Google did not return a sign-in token. Try again.', 'error');
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    (async () => {
      try {
        const { accessToken, isNewUser } = await authApi.googleSignIn({ idToken, role });
        if (!cancelled) {
          await onSuccess({ accessToken, isNewUser, role });
        }
      } catch (err) {
        if (!cancelled) {
          showToast(getApiErrorMessage(err, 'Google sign-in failed.'), 'error');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [response, role, onSuccess, showToast]);

  if (!isGoogleAuthEnabled()) {
    if (!__DEV__) return null;
    return (
      <View className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
        <Text className="text-xs leading-5 text-amber-800">
          Google sign-in is off: add EXPO_PUBLIC_GOOGLE_CLIENT_ID to internhub-app/.env (same value
          as backend GOOGLE_CLIENT_ID), then restart Expo.
        </Text>
      </View>
    );
  }

  const isDisabled = disabled || isLoading || !request;

  return (
    <Pressable
      onPress={() => promptAsync()}
      disabled={isDisabled}
      className={`flex-row items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white py-3.5 px-4 active:bg-slate-50 ${
        isDisabled ? 'opacity-60' : ''
      }`}
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
    >
      {isLoading ? (
        <ActivityIndicator color="#475569" />
      ) : (
        <Ionicons name="logo-google" size={20} color="#4285F4" />
      )}
      <Text className="text-sm font-semibold text-slate-700">Continue with Google</Text>
    </Pressable>
  );
}
