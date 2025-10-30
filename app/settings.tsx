
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable,
  Switch,
  useColorScheme,
  Platform,
  Alert
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { useSettings } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import { confirmAsync } from '@/utils/confirm';
import { storage } from '@/utils/storage';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { settings, updateSettings } = useSettings();

  const handleClearData = async () => {
    const confirmed = await confirmAsync({
      title: 'Clear All Data',
      message: 'Delete all stores, lists, pantry items, and favorites? This action cannot be undone.',
      confirmText: 'Clear Everything',
    });

    if (!confirmed) {
      return;
    }

    await storage.clearAllData();
    Alert.alert('Success', 'All data has been cleared. Please restart the app.');
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Settings',
          presentation: 'modal',
        }}
      />
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
            Display
          </Text>

          <GlassView
            style={[
              styles.settingCard,
              Platform.OS !== 'ios' && { 
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
              }
            ]}
            glassEffectStyle="regular"
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: currentColors.text }]}>
                  Hide Checked Items
                </Text>
                <Text style={[styles.settingDescription, { color: currentColors.textSecondary }]}>
                  Automatically hide completed items
                </Text>
              </View>
              <Switch
                value={settings.hideChecked}
                onValueChange={(value) => {
                  updateSettings({ hideChecked: value });
                }}
                trackColor={{ false: currentColors.border, true: colors.success }}
                thumbColor="white"
              />
            </View>
          </GlassView>

          <GlassView
            style={[
              styles.settingCard,
              Platform.OS !== 'ios' && { 
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
              }
            ]}
            glassEffectStyle="regular"
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: currentColors.text }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.settingDescription, { color: currentColors.textSecondary }]}>
                  Use dark theme (follows system)
                </Text>
              </View>
              <Switch
                value={settings.darkMode}
                onValueChange={(value) => {
                  updateSettings({ darkMode: value });
                }}
                trackColor={{ false: currentColors.border, true: colors.primary }}
                thumbColor="white"
              />
            </View>
          </GlassView>

          <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
            Shopping
          </Text>

          <GlassView
            style={[
              styles.settingCard,
              Platform.OS !== 'ios' && { 
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
              }
            ]}
            glassEffectStyle="regular"
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: currentColors.text }]}>
                  Start in Trip Mode
                </Text>
                <Text style={[styles.settingDescription, { color: currentColors.textSecondary }]}>
                  Open lists in trip mode by default
                </Text>
              </View>
              <Switch
                value={settings.startInTripMode}
                onValueChange={(value) => {
                  updateSettings({ startInTripMode: value });
                }}
                trackColor={{ false: currentColors.border, true: colors.accent }}
                thumbColor="white"
              />
            </View>
          </GlassView>

          <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
            Data
          </Text>

          <Pressable onPress={handleClearData}>
            <GlassView
              style={[
                styles.settingCard,
                Platform.OS !== 'ios' && { 
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
                }
              ]}
              glassEffectStyle="regular"
            >
              <View style={styles.settingRow}>
                <IconSymbol name="trash" color={colors.error} size={24} />
                <View style={[styles.settingInfo, { marginLeft: 16 }]}>
                  <Text style={[styles.settingTitle, { color: colors.error }]}>
                    Clear All Data
                  </Text>
                  <Text style={[styles.settingDescription, { color: currentColors.textSecondary }]}>
                    Delete all stores, lists, and items
                  </Text>
                </View>
              </View>
            </GlassView>
          </Pressable>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: currentColors.textSecondary }]}>
              Grace & Grit Groceries
            </Text>
            <Text style={[styles.footerText, { color: currentColors.textSecondary }]}>
              Version 1.0.0
            </Text>
          </View>
        </ScrollView>

        <Pressable
          style={[styles.closeButton, { backgroundColor: currentColors.primary }]}
          onPress={() => router.back()}
        >
          <Text style={styles.closeButtonText}>Done</Text>
        </Pressable>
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
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
    marginLeft: 4,
  },
  settingCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    marginBottom: 4,
  },
  closeButton: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
