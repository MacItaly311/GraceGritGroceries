
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable,
  useColorScheme,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { useStores, useLists, useItems } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import * as Haptics from 'expo-haptics';

export default function TripModeScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { stores } = useStores();
  const { lists } = useLists();
  const { items, toggleItemChecked } = useItems(id as string);

  const list = lists.find(l => l.id === id);
  const store = list ? stores.find(s => s.id === list.storeId) : undefined;

  if (!list || !store) {
    return (
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <Text style={[styles.errorText, { color: currentColors.text }]}>List not found</Text>
      </View>
    );
  }

  const uncheckedItems = items.filter(item => !item.isChecked);
  const checkedItems = items.filter(item => item.isChecked);
  const totalItems = items.length;
  const completedItems = checkedItems.length;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const handleToggleCheck = (itemId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    toggleItemChecked(itemId);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Trip Mode',
          headerStyle: {
            backgroundColor: store.color,
          },
          headerTintColor: 'white',
          headerRight: () => (
            <Pressable
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <IconSymbol name="xmark" color="white" size={24} />
            </Pressable>
          ),
        }}
      />
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        {/* Progress Header */}
        <View style={[styles.progressContainer, { backgroundColor: store.color }]}>
          <Text style={styles.progressText}>
            {completedItems} of {totalItems} items
          </Text>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressPercentage}>
            {Math.round(progress)}% Complete
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Unchecked Items - Large Touch Targets */}
          {uncheckedItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleToggleCheck(item.id)}
              style={[styles.tripItem, { borderLeftColor: store.color }]}
            >
              <View style={[styles.tripCheckbox, { borderColor: store.color }]}>
                <View style={styles.tripCheckboxInner} />
              </View>
              <View style={styles.tripItemContent}>
                <Text style={[styles.tripItemName, { color: currentColors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.tripItemQuantity, { color: currentColors.textSecondary }]}>
                  {item.quantity} {item.unit}
                </Text>
                {item.note ? (
                  <Text style={[styles.tripItemNote, { color: currentColors.textSecondary }]}>
                    {item.note}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          ))}

          {/* Checked Items - Collapsed */}
          {checkedItems.length > 0 && (
            <View style={styles.completedSection}>
              <Text style={[styles.completedTitle, { color: currentColors.textSecondary }]}>
                Completed
              </Text>
              {checkedItems.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleToggleCheck(item.id)}
                  style={[styles.tripItemCompleted, { borderLeftColor: currentColors.border }]}
                >
                  <View style={[styles.tripCheckboxCompleted, { backgroundColor: store.color }]}>
                    <IconSymbol name="checkmark" color="white" size={20} />
                  </View>
                  <Text style={[styles.tripItemNameCompleted, { color: currentColors.textSecondary }]}>
                    {item.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {items.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol name="cart" color={currentColors.textSecondary} size={80} />
              <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
                No items in this list
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    padding: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  progressText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 4,
  },
  progressPercentage: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.9,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  tripItem: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 6,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 3,
    minHeight: 100,
  },
  tripCheckbox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  tripCheckboxInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  tripItemContent: {
    flex: 1,
  },
  tripItemName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  tripItemQuantity: {
    fontSize: 18,
    marginBottom: 4,
  },
  tripItemNote: {
    fontSize: 16,
    fontStyle: 'italic',
  },
  completedSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  completedTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  tripItemCompleted: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  tripCheckboxCompleted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  tripItemNameCompleted: {
    fontSize: 18,
    textDecorationLine: 'line-through',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 40,
  },
  headerButton: {
    padding: 8,
  },
});
