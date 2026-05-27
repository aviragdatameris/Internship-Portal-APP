/** Same Web Client ID as internhub-web NEXT_PUBLIC_GOOGLE_CLIENT_ID / backend GOOGLE_CLIENT_ID */
export function getGoogleClientId(): string {
  return process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';
}

export function isGoogleAuthEnabled(): boolean {
  return Boolean(getGoogleClientId());
}
