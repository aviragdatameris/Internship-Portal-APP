import { Link, usePathname, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { UserRole } from '@/types/user';

const explorePath = '/internships/index' as const;

function navLabel(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
    ? 'text-brand-700 font-bold'
    : 'text-slate-600 font-semibold';
}

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    showToast('Signed out successfully!', 'info');
    router.replace('/');
  };

  const showExplore = !user || user.role === UserRole.INTERN;

  const navLinks = user ? (
    <>
      {showExplore && (
        <Pressable onPress={() => router.push(explorePath)}>
          <Text className={`text-sm ${navLabel(pathname, explorePath)}`}>Explore</Text>
        </Pressable>
      )}
      <Pressable
        onPress={() =>
          showToast('Dashboard is available on web — mobile dashboard coming soon.', 'info')
        }
      >
        <Text className="text-sm font-semibold text-slate-600">Dashboard</Text>
      </Pressable>
    </>
  ) : (
    <>
      <Link href="/auth/signin" asChild>
        <Pressable>
          <Text className="text-sm font-semibold text-slate-600">Sign in</Text>
        </Pressable>
      </Link>
      <Button title="Get started" size="sm" onPress={() => router.push('/auth/signup')} />
    </>
  );

  return (
    <>
      <View
        className="border-b border-slate-200/80 bg-white/95 px-4 pb-3"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => router.push('/')}
            className="min-w-0 flex-1 flex-row items-center gap-2.5"
          >
            <LinearGradient
              colors={['#ff571d', '#ff7340', '#e11d48']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="h-10 w-10 items-center justify-center rounded-xl"
            >
              <Text className="text-sm font-black text-white">IH</Text>
            </LinearGradient>
            <Text className="text-lg font-extrabold tracking-tight text-slate-950" numberOfLines={1}>
              InternHub
            </Text>
          </Pressable>

          {/* Desktop-style row on wider phones */}
          <View className="hidden flex-row items-center gap-3 sm:flex">{navLinks}</View>
          {user && (
            <View className="hidden flex-row items-center gap-2 sm:flex">
              <Button title="Sign out" variant="secondary" size="sm" onPress={handleLogout} />
            </View>
          )}

          {/* Mobile menu */}
          <View className="flex-row items-center gap-2 sm:hidden">
            <Pressable
              onPress={() => setMenuOpen(true)}
              className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white"
              accessibilityLabel="Open menu"
            >
              <Ionicons name="menu" size={22} color="#0f172a" />
            </Pressable>
          </View>
        </View>
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable className="flex-1 bg-slate-900/40" onPress={() => setMenuOpen(false)} />
        <View
          className="absolute left-0 right-0 border-b border-slate-200 bg-white px-4 py-4 shadow-lg"
          style={{ top: insets.top + 56 }}
        >
          <View className="gap-1">
            <Pressable
              className="rounded-lg px-3 py-2.5 active:bg-brand-50"
              onPress={() => {
                setMenuOpen(false);
                router.push('/');
              }}
            >
              <Text className={`text-sm ${navLabel(pathname, '/')}`}>Home</Text>
            </Pressable>
            {user ? (
              <>
                {showExplore && (
                  <Pressable
                    className="rounded-lg px-3 py-2.5 active:bg-brand-50"
                    onPress={() => {
                      setMenuOpen(false);
                      router.push(explorePath);
                    }}
                  >
                    <Text className={`text-sm ${navLabel(pathname, explorePath)}`}>Explore</Text>
                  </Pressable>
                )}
                <Pressable
                  className="rounded-lg px-3 py-2.5 active:bg-brand-50"
                  onPress={() => {
                    setMenuOpen(false);
                    showToast('Dashboard coming soon on mobile.', 'info');
                  }}
                >
                  <Text className="text-sm font-semibold text-slate-600">Dashboard</Text>
                </Pressable>
                <View className="mt-3 border-t border-slate-100 pt-3">
                  <Button title="Sign out" variant="secondary" size="sm" onPress={handleLogout} />
                </View>
              </>
            ) : (
              <>
                <Link href="/auth/signin" asChild>
                  <Pressable
                    className="rounded-lg px-3 py-2.5"
                    onPress={() => setMenuOpen(false)}
                  >
                    <Text className="text-sm font-semibold text-slate-600">Sign in</Text>
                  </Pressable>
                </Link>
                <Pressable
                  className="mt-2"
                  onPress={() => {
                    setMenuOpen(false);
                    router.push('/auth/signup');
                  }}
                >
                  <Button title="Get started" size="sm" onPress={() => router.push('/auth/signup')} />
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
