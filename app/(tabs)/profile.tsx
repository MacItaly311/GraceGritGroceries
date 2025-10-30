
import React, { useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  Pressable,
  useColorScheme,
  Platform
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { useTheme } from '@react-navigation/native';
import { colors, darkColors } from '@/styles/commonStyles';
import { useStores, useLists, useFavorites } from '@/hooks/useStorage';
import { storage } from '@/utils/storage';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { stores } = useStores();
  const { lists } = useLists();
  const { favorites } = useFavorites();

  // Calculate total items without calling hooks in a callback
  const totalItems = useMemo(() => {
    return lists.reduce((acc, list) => {
      const items = storage.getItems(list.id);
      return acc + items.length;
    }, 0);
  }, [lists]);

  const stats = [
    { label: 'Stores', value: stores.length, icon: 'cart', color: colors.primary },
    { label: 'Lists', value: lists.length, icon: 'list.bullet', color: colors.secondary },
    { label: 'Favorites', value: favorites.length, icon: 'star.fill', color: colors.warning },
  ];

  return (
    <>
      {Platform.OS === 'ios' && (
        <Stack.Screen
          options={{
            title: 'Profile',
            headerRight: () => (
              <Pressable
                onPress={() => router.push('/settings')}
                style={styles.headerButton}
              >
                <IconSymbol name="gear" color={theme.colors.primary} size={24} />
              </Pressable>
            ),
          }}
        />
      )}
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS !== 'ios' && styles.scrollContentWithTabBar
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <IconSymbol name="person.fill" color="white" size={48} />
            </View>
            <Text style={[styles.title, { color: currentColors.text }]}>
              Grace & Grit Groceries
            </Text>
            <Text style={[styles.subtitle, { color: currentColors.textSecondary }]}>
              Your shopping companion
            </Text>
          </View>

          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <GlassView
                key={index}
                style={[
                  styles.statCard,
                  Platform.OS !== 'ios' && { 
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
                  }
                ]}
                glassEffectStyle="regular"
              >
                <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
                  <IconSymbol name={stat.icon} color="white" size={28} />
                </View>
                <Text style={[styles.statValue, { color: currentColors.text }]}>
                  {stat.value}
                </Text>
                <Text style={[styles.statLabel, { color: currentColors.textSecondary }]}>
                  {stat.label}
                </Text>
              </GlassView>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
              Quick Actions
            </Text>

            <Pressable onPress={() => router.push('/settings')}>
              <GlassView
                style={[
                  styles.actionCard,
                  Platform.OS !== 'ios' && { 
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
                  }
                ]}
                glassEffectStyle="regular"
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.accent }]}>
                  <IconSymbol name="gear" color="white" size={24} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={[styles.actionTitle, { color: currentColors.text }]}>
                    Settings
                  </Text>
                  <Text style={[styles.actionDescription, { color: currentColors.textSecondary }]}>
                    Manage app preferences
                  </Text>
                </View>
                <IconSymbol 
                  name="chevron.right" 
                  color={currentColors.textSecondary} 
                  size={20} 
                />
              </GlassView>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: currentColors.textSecondary }]}>
              Made with ❤️ for organized shopping
            </Text>
            <Text style={[styles.footerText, { color: currentColors.textSecondary }]}>
              Version 1.0.0
            </Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  scrollContentWithTabBar: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  actionCard: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 14,
    marginBottom: 4,
  },
  headerButton: {
    padding: 6,
  },
});
