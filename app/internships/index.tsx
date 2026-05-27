import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/Button';
import { fetchListings } from '@/lib/api/internships';
import { resolveCompanyName } from '@/lib/companyBranding';
import { Internship } from '@/types/internship';

export default function InternshipsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; location?: string }>();

  const [q, setQ] = useState(typeof params.q === 'string' ? params.q : '');
  const [location, setLocation] = useState(
    typeof params.location === 'string' ? params.location : '',
  );
  const [listings, setListings] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchListings({
        q: q.trim() || undefined,
        location: location.trim() || undefined,
        limit: 20,
        page: 1,
      });
      setListings(data.data ?? []);
    } catch {
      setError('Could not load internships. Check your connection and API URL.');
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [q, location]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View className="flex-1 bg-white">
      <AppHeader />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 py-6">
          <Text className="text-xs font-extrabold uppercase tracking-widest text-brand-700">
            Explore
          </Text>
          <Text className="mt-2 text-2xl font-black text-slate-950">Browse internships</Text>
          <Text className="mt-2 text-sm text-slate-600">
            Filter by role and location — same listings as the web app.
          </Text>

          <View className="mt-5 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Role or keyword…"
              placeholderTextColor="#94a3b8"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900"
            />
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Location…"
              placeholderTextColor="#94a3b8"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900"
            />
            <Button title="Search" onPress={load} />
          </View>

          {loading && <ActivityIndicator className="my-8" color="#ff571d" />}
          {error && <Text className="my-6 text-sm text-rose-600">{error}</Text>}
          {!loading && !error && listings.length === 0 && (
            <Text className="my-6 text-sm text-slate-500">No internships match your filters.</Text>
          )}

          <View className="mt-4 gap-3">
            {listings.map((listing) => (
              <Pressable
                key={listing._id}
                className="rounded-2xl border border-slate-200 bg-white p-4 active:bg-slate-50"
                onPress={() => router.push('/')}
              >
                <Text className="text-base font-bold text-slate-900">{listing.title}</Text>
                <Text className="mt-1 text-sm text-slate-500">
                  {resolveCompanyName(listing.employer)} · {listing.location}
                </Text>
                {listing.category && (
                  <Text className="mt-2 self-start rounded bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-700">
                    {listing.category}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
