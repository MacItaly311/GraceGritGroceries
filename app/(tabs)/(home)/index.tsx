
import React, { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import {
  ScrollView,
  Pressable,
  StyleSheet,
  View,
  Text,
  Platform,
  TextInput,
  Modal,
  useColorScheme,
} from 'react-native';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { useTheme } from '@react-navigation/native';
import { useStores, useLists } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import { confirmAsync } from '@/utils/confirm';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { stores, createStore, deleteStore } = useStores();
  const { lists } = useLists();
  
  const [showAddStore, setShowAddStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState('');
  const [selectedColor, setSelectedColor] = useState(colors.primary);

  const storeColorOptions = [
    { name: 'Red', color: '#c62026' },
    { name: 'Blue', color: '#29abe2' },
    { name: 'Green', color: '#5cb85c' },
    { name: 'Teal', color: '#00674f' },
    { name: 'Orange', color: '#ff9800' },
    { name: 'Purple', color: '#9c27b0' },
  ];

  const handleAddStore = () => {
    if (newStoreName.trim()) {
      createStore(newStoreName.trim(), selectedColor, ['Produce', 'Meat', 'Dairy', 'Bakery', 'Frozen', 'Pantry']);
      setNewStoreName('');
      setSelectedColor(colors.primary);
      setShowAddStore(false);
    }
  };

  const handleDeleteStore = async (storeId: string, storeName: string) => {
    const confirmed = await confirmAsync({
      title: 'Delete Store',
      message: `Delete ${storeName}? All lists and items for this store will be removed.`,
    });

    if (!confirmed) {
      return;
    }

    deleteStore(storeId);
  };

  const getStoreListCount = (storeId: string) => {
    return lists.filter(list => list.storeId === storeId).length;
  };

  const renderHeaderRight = () => (
    <Pressable
      onPress={() => setShowAddStore(true)}
      style={styles.headerButtonContainer}
    >
      <IconSymbol name="plus" color={theme.colors.primary} size={24} />
    </Pressable>
  );

  const renderHeaderLeft = () => (
    <Pressable
      onPress={() => router.push('/settings')}
      style={styles.headerButtonContainer}
    >
      <IconSymbol name="gear" color={theme.colors.primary} size={24} />
    </Pressable>
  );

  return (
    <>
      {Platform.OS === 'ios' && (
        <Stack.Screen
          options={{
            title: 'Grace & Grit Groceries',
            headerRight: renderHeaderRight,
            headerLeft: renderHeaderLeft,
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
            <Text style={[styles.headerTitle, { color: currentColors.text }]}>
              My Stores
            </Text>
            <Text style={[styles.headerSubtitle, { color: currentColors.textSecondary }]}>
              {stores.length} {stores.length === 1 ? 'store' : 'stores'}
            </Text>
          </View>

          <View style={styles.addButtonRow}>
            <Pressable
              onPress={() => setShowAddStore(true)}
              style={[styles.inlineFab, { backgroundColor: colors.primary }]}
              accessibilityLabel="Add store"
            >
              <IconSymbol name="plus" color="white" size={24} />
            </Pressable>
          </View>

          {stores.map(store => {
            const listCount = getStoreListCount(store.id);
            return (
              <GlassView
                key={store.id}
                style={[
                  styles.storeCard,
                  Platform.OS !== 'ios' && {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)',
                  },
                ]}
                glassEffectStyle="regular"
              >
                <Pressable
                  style={styles.storeMain}
                  onPress={() => router.push(`/store/${store.id}`)}
                >
                  <View style={[styles.storeIcon, { backgroundColor: store.color }]}>
                    <IconSymbol name="cart" color="white" size={28} />
                  </View>
                  <View style={styles.storeContent}>
                    <Text style={[styles.storeName, { color: currentColors.text }]}>
                      {store.name}
                    </Text>
                    <Text style={[styles.storeInfo, { color: currentColors.textSecondary }]}>
                      {listCount} {listCount === 1 ? 'list' : 'lists'}
                    </Text>
                  </View>
                  <IconSymbol
                    name="chevron.right"
                    color={currentColors.textSecondary}
                    size={20}
                  />
                </Pressable>
                <Pressable
                  onPress={() => handleDeleteStore(store.id, store.name)}
                  style={styles.storeActionButton}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${store.name}`}
                >
                  <IconSymbol name="trash" color={colors.error} size={22} />
                </Pressable>
              </GlassView>
            );
          })}

          {stores.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol name="cart" color={currentColors.textSecondary} size={64} />
              <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
                No stores yet
              </Text>
              <Text style={[styles.emptyStateSubtext, { color: currentColors.textSecondary }]}>
                Tap the + button to add your first store
          </Text>
        </View>
      )}
    </ScrollView>

    {/* Add Store Modal */}
        <Modal
          visible={showAddStore}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddStore(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  Add Store
                </Text>
                <Pressable onPress={() => setShowAddStore(false)}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              <TextInput
                style={[styles.input, { 
                  color: currentColors.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                  borderColor: currentColors.border
                }]}
                placeholder="Store name"
                placeholderTextColor={currentColors.textSecondary}
                value={newStoreName}
                onChangeText={setNewStoreName}
                autoFocus
              />

              <Text style={[styles.colorLabel, { color: currentColors.text }]}>
                Store Color
              </Text>
              <View style={styles.colorOptions}>
                {storeColorOptions.map((option) => (
                  <Pressable
                    key={option.color}
                    onPress={() => setSelectedColor(option.color)}
                    style={[
                      styles.colorOption,
                      { backgroundColor: option.color },
                      selectedColor === option.color && styles.colorOptionSelected
                    ]}
                  >
                    {selectedColor === option.color && (
                      <IconSymbol name="checkmark" color="white" size={20} />
                    )}
                  </Pressable>
                ))}
              </View>

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton, { borderColor: currentColors.border }]}
                  onPress={() => setShowAddStore(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: currentColors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.addButton, { backgroundColor: currentColors.primary }]}
                  onPress={handleAddStore}
                  disabled={!newStoreName.trim()}
                >
                  <Text style={styles.addButtonText}>Add Store</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  scrollContentWithTabBar: {
    paddingBottom: 100,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  storeCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storeMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  storeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  storeContent: {
    flex: 1,
  },
  storeName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  storeInfo: {
    fontSize: 14,
  },
  storeActionButton: {
    padding: 8,
    borderRadius: 10,
    marginLeft: 8,
  },
  headerButtonContainer: {
    padding: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 16,
    textAlign: 'center',
  },
  addButtonRow: {
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  inlineFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    minHeight: 300,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 24,
  },
  colorLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  colorOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: colors.primary,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
