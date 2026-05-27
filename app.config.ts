import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'InternHub',
  slug: 'internhub-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'internhub',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.internhub.app',
  },
  android: {
    package: 'com.internhub.app',
    adaptiveIcon: {
      backgroundColor: '#fff5f0',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: ['expo-router', 'expo-secure-store', 'expo-web-browser'],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000',
  },
};

export default config;
