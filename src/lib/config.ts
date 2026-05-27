import Constants from 'expo-constants';
import { Platform } from 'react-native';

const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;

/** Android emulator reaches host machine via 10.0.2.2 */
const defaultDev =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() || extra?.apiUrl?.trim() || defaultDev;
