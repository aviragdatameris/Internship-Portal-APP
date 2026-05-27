import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export function HeroSearch() {
  const router = useRouter();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');

  const onSearch = () => {
    if (user) {
      router.push({
        pathname: '/internships/index',
        params: {
          ...(q.trim() ? { q: q.trim() } : {}),
          ...(location.trim() ? { location: location.trim() } : {}),
        },
      });
      return;
    }
    router.push('/auth/signup');
  };

  return (
    <View className="gap-2 rounded-2xl border border-white/20 bg-white/95 p-3 shadow-2xl">
      <View className="flex-row items-center gap-2.5 px-2 py-1.5">
        <Ionicons name="search" size={18} color="#94a3b8" />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Role title, keywords…"
          placeholderTextColor="#94a3b8"
          className="flex-1 py-2 text-sm font-medium text-slate-800"
        />
      </View>
      <View className="mx-2 h-px bg-slate-200" />
      <View className="flex-row items-center gap-2.5 px-2 py-1.5">
        <Ionicons name="location-outline" size={18} color="#94a3b8" />
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="Location…"
          placeholderTextColor="#94a3b8"
          className="flex-1 py-2 text-sm font-medium text-slate-800"
        />
      </View>
      <Button title="Search internships" size="lg" onPress={onSearch} className="mt-1" />
    </View>
  );
}
