import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/layout/AppHeader';
import { HeroSearch } from '@/components/landing/HeroSearch';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { fetchRecentListings } from '@/lib/api/internships';
import {
  LANDING_EMPLOYER_IMAGE,
  LANDING_HERO_IMAGE,
  LANDING_JOB_SEEKER_IMAGE,
} from '@/lib/landing';
import { getCompanyBranding, resolveCompanyName } from '@/lib/companyBranding';
import { Internship } from '@/types/internship';

function formatListingDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function uniqueEmployers(listings: Internship[]) {
  const seen = new Set<string>();
  const out: { id: string; name: string; industry: string; logo?: string }[] = [];
  for (const listing of listings) {
    if (seen.has(listing.employerId)) continue;
    seen.add(listing.employerId);
    out.push({
      id: listing.employerId,
      name: resolveCompanyName(listing.employer),
      industry: listing.employer?.industry?.trim() || 'Hiring partner',
      logo: listing.employer?.companyLogoUrl,
    });
  }
  return out.slice(0, 5);
}

function SectionHeader({
  icon,
  title,
  iconBg,
  iconColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <View className="flex-row items-center gap-2 border-b border-slate-100 pb-4">
      <View className={`h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
        <Ionicons name={icon} size={16} color={iconColor} />
      </View>
      <Text className="text-lg font-extrabold text-slate-900">{title}</Text>
    </View>
  );
}

export default function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [listings, setListings] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  const onListingPress = () => {
    if (user) router.push('/internships/index');
    else router.push('/auth/signup');
  };

  useEffect(() => {
    fetchRecentListings(8)
      .then(setListings)
      .finally(() => setLoading(false));
  }, []);

  const employers = uniqueEmployers(listings);
  const stats = [
    { icon: 'briefcase-outline' as const, label: `${Math.max(listings.length, 1)}+ live roles` },
    { icon: 'business-outline' as const, label: `${Math.max(employers.length, 1)}+ companies` },
    { icon: 'shield-checkmark-outline' as const, label: 'Verified employers' },
    { icon: 'people-outline' as const, label: 'One-click apply' },
  ];

  return (
    <View className="flex-1 bg-white">
      <AppHeader />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View className="relative h-[420px] overflow-hidden">
          <RemoteImage uri={LANDING_HERO_IMAGE} fill contentFit="cover" />
          <LinearGradient
            colors={['rgba(15,23,42,0.55)', 'rgba(15,23,42,0.2)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="absolute inset-0"
          />
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.4)', '#ffffff']}
            className="absolute bottom-0 left-0 right-0 h-2/5"
          />

          <View className="relative px-5 pb-8 pt-6">
            <View className="flex-row items-center gap-2 self-start rounded-full border border-white/30 bg-black/25 px-3 py-1">
              <Ionicons name="sparkles" size={14} color="#ffb08a" />
              <Text className="text-xs font-bold uppercase tracking-wider text-white">
                InternHub · Student internships
              </Text>
            </View>

            <Text className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white">
              Your Journey. Your Career.{'\n'}Your Future.
            </Text>
            <Text className="mt-3 max-w-md text-base leading-relaxed text-white/95">
              Find your dream internship among verified employers and roles built for students.
            </Text>

            <View className="mt-6">
              <HeroSearch />
              <View className="mt-4 flex-row flex-wrap gap-2">
                {stats.map(({ icon, label }) => (
                  <View
                    key={label}
                    className="flex-row items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3 py-1.5"
                  >
                    <Ionicons name={icon} size={14} color="#ffb08a" />
                    <Text className="text-xs font-semibold text-white">{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Three-panel card */}
        <View className="-mt-16 px-5">
          <View className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl">
            {/* Featured internships */}
            <View className="border-b border-slate-100 p-6">
              <SectionHeader
                icon="briefcase-outline"
                title="Featured internships"
                iconBg="bg-brand-100"
                iconColor="#9a3110"
              />
              {loading ? (
                <ActivityIndicator className="my-6" color="#ff571d" />
              ) : listings.length === 0 ? (
                <Text className="py-6 text-sm text-slate-500">
                  No live listings yet. Check back soon.
                </Text>
              ) : (
                <View className="mt-2 divide-y divide-slate-100">
                  {listings.slice(0, 5).map((listing) => (
                    <Pressable
                      key={listing._id}
                      className="py-4 active:bg-slate-50"
                      onPress={onListingPress}
                    >
                      <View className="flex-row items-start justify-between gap-2">
                        <Text className="flex-1 text-sm font-bold text-slate-900" numberOfLines={1}>
                          {listing.title}
                        </Text>
                        {listing.category && (
                          <Text className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                            {listing.category}
                          </Text>
                        )}
                      </View>
                      <Text className="mt-0.5 text-xs font-medium text-slate-500">
                        {resolveCompanyName(listing.employer)}
                        <Text className="text-slate-300"> | </Text>
                        {listing.location}
                      </Text>
                      <View className="mt-1.5 flex-row items-center gap-1">
                        <Ionicons name="calendar-outline" size={12} color="#94a3b8" />
                        <Text className="text-[11px] text-slate-400">
                          {formatListingDate(listing.createdAt)}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
              <Pressable onPress={onListingPress} className="mt-3">
                <Text className="text-xs font-bold text-brand-800">View all internships →</Text>
              </Pressable>
            </View>

            {/* Companies */}
            <View className="border-b border-slate-100 p-6">
              <SectionHeader
                icon="business-outline"
                title="Company profiles"
                iconBg="bg-brand-100"
                iconColor="#0f766e"
              />
              {employers.length === 0 ? (
                <Text className="text-sm text-slate-500">
                  Employers will appear here as they post roles.
                </Text>
              ) : (
                <View className="mt-3 gap-2">
                  {employers.map((employer) => {
                    const branding = getCompanyBranding(employer.id, employer.name);
                    return (
                      <Pressable
                        key={employer.id}
                        className="flex-row items-center gap-3 rounded-xl p-2 active:bg-slate-50"
                        onPress={onListingPress}
                      >
                        <View
                          className="h-11 w-11 items-center justify-center overflow-hidden rounded-lg"
                          style={{ backgroundColor: employer.logo ? '#fff' : branding.backgroundColor }}
                        >
                          {employer.logo ? (
                            <Image
                              source={{ uri: employer.logo }}
                              style={styles.logoImage}
                              contentFit="cover"
                            />
                          ) : (
                            <Text className="text-sm font-black" style={{ color: branding.color }}>
                              {branding.char}
                            </Text>
                          )}
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>
                            {employer.name}
                          </Text>
                          <Text className="text-xs text-slate-500" numberOfLines={1}>
                            {employer.industry}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {!user && (
              <View className="p-6">
                <SectionHeader
                  icon="people-outline"
                  title="Get started"
                  iconBg="bg-emerald-100"
                  iconColor="#065f46"
                />
                <View className="mt-4 gap-3">
                  <Link href="/auth/signup" asChild>
                    <Pressable className="overflow-hidden rounded-2xl border border-slate-100 active:opacity-95">
                      <RemoteImage uri={LANDING_JOB_SEEKER_IMAGE} aspectRatio={16 / 9} />
                      <View className="p-4">
                        <Text className="text-sm font-extrabold text-slate-900">Job seekers</Text>
                        <Text className="mt-1 text-xs leading-relaxed text-slate-500">
                          Profile setup, resume upload, skills exam, and application alerts.
                        </Text>
                      </View>
                    </Pressable>
                  </Link>
                  <Pressable
                    className="overflow-hidden rounded-2xl border border-slate-100 active:opacity-95"
                    onPress={() => router.push('/auth/signup')}
                  >
                    <RemoteImage uri={LANDING_EMPLOYER_IMAGE} aspectRatio={16 / 9} />
                    <View className="p-4">
                      <Text className="text-sm font-extrabold text-slate-900">Employers</Text>
                      <Text className="mt-1 text-xs leading-relaxed text-slate-500">
                        Post internships, review applications, and chat with candidates.
                      </Text>
                      <Text className="mt-2 text-xs font-bold text-brand-700">
                        Employer signup — coming soon on mobile
                      </Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Browse strip */}
        <View className="mt-8 border-t border-slate-100 bg-slate-50/80 px-5 py-8">
          <View className="flex-row flex-wrap items-center justify-between gap-4">
            <View className="flex-row items-center gap-2">
              <Ionicons name="location-outline" size={20} color="#c23d11" />
              <Text className="flex-1 text-sm font-semibold text-slate-700">
                Browse roles by location, skills, and InternHub exam score.
              </Text>
            </View>
            <Button title="Explore all internships" onPress={onListingPress} />
          </View>
        </View>

        <Text className="px-5 py-4 text-center text-xs text-slate-500">
          Copyright {new Date().getFullYear()} InternHub. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  logoImage: {
    width: 44,
    height: 44,
  },
});
