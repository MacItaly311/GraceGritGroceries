
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  useColorScheme,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { useStores, useLists, useFavorites } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import { useTheme } from '@react-navigation/native';
import { confirmAsync } from '@/utils/confirm';
import { Favorite } from '@/types';

export default function StoreScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { stores } = useStores();
  const { lists, createList, deleteList } = useLists(id as string);
  const { favorites, createFavorite, updateFavorite, deleteFavorite } = useFavorites();
  
  const [activeTab, setActiveTab] = useState<'lists' | 'favorites' | 'aisles'>('lists');
  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [showFavoriteModal, setShowFavoriteModal] = useState(false);
  const [favoriteName, setFavoriteName] = useState('');
  const [favoriteQuantity, setFavoriteQuantity] = useState('1');
  const [favoriteUnit, setFavoriteUnit] = useState('');
  const [editingFavorite, setEditingFavorite] = useState<Favorite | null>(null);

  const store = stores.find(s => s.id === id);

  if (!store) {
    return (
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <Text style={[styles.errorText, { color: currentColors.text }]}>Store not found</Text>
      </View>
    );
  }

  const handleAddList = () => {
    if (newListName.trim()) {
      createList(store.id, newListName.trim());
      setNewListName('');
      setShowAddList(false);
    }
  };

  const handleDeleteList = async (listId: string, listName: string) => {
    const confirmed = await confirmAsync({
      title: 'Delete List',
      message: `Delete "${listName}"? All items inside will be removed.`,
    });

    if (!confirmed) {
      return;
    }

    deleteList(listId);
  };

  const resetFavoriteForm = () => {
    setFavoriteName('');
    setFavoriteQuantity('1');
    setFavoriteUnit('');
    setEditingFavorite(null);
    setShowFavoriteModal(false);
  };

  const handleAddFavorite = () => {
    setEditingFavorite(null);
    setFavoriteName('');
    setFavoriteQuantity('1');
    setFavoriteUnit('');
    setShowFavoriteModal(true);
  };

  const handleEditFavorite = (favorite: Favorite) => {
    setEditingFavorite(favorite);
    setFavoriteName(favorite.name);
    setFavoriteQuantity(favorite.quantity.toString());
    setFavoriteUnit(favorite.unit);
    setShowFavoriteModal(true);
  };

  const handleSaveFavorite = () => {
    if (!favoriteName.trim()) {
      return;
    }

    const quantity = Number(favoriteQuantity) || 1;
    const unit = favoriteUnit.trim();

    if (editingFavorite) {
      updateFavorite(editingFavorite.id, {
        name: favoriteName.trim(),
        quantity,
        unit,
      });
    } else {
      createFavorite(favoriteName.trim(), unit, quantity);
    }

    resetFavoriteForm();
  };

  const handleRemoveFavorite = async (favorite: Favorite) => {
    const confirmed = await confirmAsync({
      title: 'Remove Favorite',
      message: `Remove "${favorite.name}" from favorites?`,
      confirmText: 'Remove',
    });

    if (!confirmed) {
      return;
    }

    deleteFavorite(favorite.id);

    if (editingFavorite?.id === favorite.id) {
      resetFavoriteForm();
    }
  };

  const renderLists = () => (
    <View style={styles.tabContent}>
      {lists.map(list => (
        <GlassView
          key={list.id}
          style={[
            styles.listCard,
            Platform.OS !== 'ios' && {
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)',
            },
          ]}
          glassEffectStyle="regular"
        >
          <Pressable
            style={styles.listMain}
            onPress={() => router.push(`/list/${list.id}`)}
          >
            <View style={[styles.listIcon, { backgroundColor: store.color }]}>
              <IconSymbol name="list.bullet" color="white" size={24} />
            </View>
            <View style={styles.listContent}>
              <Text style={[styles.listName, { color: currentColors.text }]}>
                {list.name}
              </Text>
              <Text style={[styles.listDate, { color: currentColors.textSecondary }]}>
                Updated {new Date(list.updatedAt).toLocaleDateString()}
              </Text>
            </View>
            <IconSymbol
              name="chevron.right"
              color={currentColors.textSecondary}
              size={20}
            />
          </Pressable>
          <Pressable
            style={styles.listActionButton}
            onPress={() => handleDeleteList(list.id, list.name)}
            accessibilityLabel={`Delete ${list.name}`}
          >
            <IconSymbol name="trash" color={colors.error} size={20} />
          </Pressable>
        </GlassView>
      ))}

      {lists.length === 0 && (
        <View style={styles.emptyState}>
          <IconSymbol name="list.bullet" color={currentColors.textSecondary} size={64} />
          <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
            No lists yet
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: currentColors.textSecondary }]}>
            Tap the + button to create your first list
          </Text>
        </View>
      )}

      <Pressable
        style={[styles.addButton, { backgroundColor: store.color }]}
        onPress={() => setShowAddList(true)}
      >
        <IconSymbol name="plus" color="white" size={24} />
        <Text style={styles.addButtonText}>Add List</Text>
      </Pressable>
    </View>
  );

  const renderFavorites = () => (
    <View style={styles.tabContent}>
      {favorites.map(favorite => (
        <GlassView
          key={favorite.id}
          style={[
            styles.favoriteCard,
            Platform.OS !== 'ios' && {
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)',
            },
          ]}
          glassEffectStyle="regular"
        >
          <View style={styles.favoriteContentRow}>
            <View style={styles.favoriteContent}>
              <View style={[styles.favoriteIcon, { backgroundColor: colors.warning }]}>
                <IconSymbol name="star.fill" color="white" size={20} />
              </View>
              <View style={styles.favoriteText}>
                <Text style={[styles.favoriteName, { color: currentColors.text }]}>
                  {favorite.name}
                </Text>
                <Text style={[styles.favoriteUnit, { color: currentColors.textSecondary }]}>
                  {favorite.quantity} {favorite.unit}
                </Text>
              </View>
            </View>
            <View style={styles.favoriteActions}>
              <Pressable
                onPress={() => handleEditFavorite(favorite)}
                style={[styles.favoriteActionButton, { marginLeft: 0 }]}
                accessibilityLabel={`Edit ${favorite.name}`}
              >
                <IconSymbol name="pencil" color={currentColors.text} size={18} />
              </Pressable>
              <Pressable
                onPress={() => handleRemoveFavorite(favorite)}
                style={styles.favoriteActionButton}
                accessibilityLabel={`Remove ${favorite.name}`}
              >
                <IconSymbol name="trash" color={colors.error} size={18} />
              </Pressable>
            </View>
          </View>
        </GlassView>
      ))}

      {favorites.length === 0 && (
        <View style={styles.emptyState}>
          <IconSymbol name="star" color={currentColors.textSecondary} size={64} />
          <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
            No favorites yet
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: currentColors.textSecondary }]}>
            Mark items as favorites to see them here
          </Text>
        </View>
      )}

      <Pressable
        style={[styles.addButton, { backgroundColor: store.color }]}
        onPress={handleAddFavorite}
      >
        <IconSymbol name="plus" color="white" size={24} />
        <Text style={styles.addButtonText}>Add Favorite</Text>
      </Pressable>
    </View>
  );

  const renderAisles = () => (
    <View style={styles.tabContent}>
      {store.aisleOrder.map((aisle, index) => (
        <GlassView
          key={index}
          style={[
            styles.aisleCard,
            Platform.OS !== 'ios' && { 
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
            }
          ]}
          glassEffectStyle="regular"
        >
          <View style={[styles.aisleNumber, { backgroundColor: store.color }]}>
            <Text style={styles.aisleNumberText}>{index + 1}</Text>
          </View>
          <Text style={[styles.aisleName, { color: currentColors.text }]}>
            {aisle}
          </Text>
        </GlassView>
      ))}
    </View>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: store.name,
          headerStyle: {
            backgroundColor: store.color,
          },
          headerTintColor: 'white',
        }}
      />
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        {/* Tab Bar */}
        <View style={[styles.tabBar, { borderBottomColor: currentColors.border }]}>
          <Pressable
            style={[styles.tab, activeTab === 'lists' && { borderBottomColor: store.color }]}
            onPress={() => setActiveTab('lists')}
          >
            <Text style={[
              styles.tabText,
              { color: currentColors.text },
              activeTab === 'lists' && { color: store.color, fontWeight: '600' }
            ]}>
              Lists
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'favorites' && { borderBottomColor: store.color }]}
            onPress={() => setActiveTab('favorites')}
          >
            <Text style={[
              styles.tabText,
              { color: currentColors.text },
              activeTab === 'favorites' && { color: store.color, fontWeight: '600' }
            ]}>
              Favorites
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'aisles' && { borderBottomColor: store.color }]}
            onPress={() => setActiveTab('aisles')}
          >
            <Text style={[
              styles.tabText,
              { color: currentColors.text },
              activeTab === 'aisles' && { color: store.color, fontWeight: '600' }
            ]}>
              Aisles
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'lists' && renderLists()}
          {activeTab === 'favorites' && renderFavorites()}
          {activeTab === 'aisles' && renderAisles()}
        </ScrollView>

        {/* Add List Modal */}
        <Modal
          visible={showAddList}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddList(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  New List
                </Text>
                <Pressable onPress={() => setShowAddList(false)}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              <TextInput
                style={[styles.input, { 
                  color: currentColors.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                  borderColor: currentColors.border
                }]}
                placeholder="List name"
                placeholderTextColor={currentColors.textSecondary}
                value={newListName}
                onChangeText={setNewListName}
                autoFocus
              />

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton, { borderColor: currentColors.border, marginRight: 12 }]}
                  onPress={() => setShowAddList(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: currentColors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: store.color }]}
                  onPress={handleAddList}
                  disabled={!newListName.trim()}
                >
                  <Text style={styles.saveButtonText}>Create</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Favorite Modal */}
        <Modal
          visible={showFavoriteModal}
          animationType="slide"
          transparent={true}
          onRequestClose={resetFavoriteForm}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  {editingFavorite ? 'Edit Favorite' : 'New Favorite'}
                </Text>
                <Pressable onPress={resetFavoriteForm}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              <TextInput
                style={[styles.input, {
                  color: currentColors.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                  borderColor: currentColors.border,
                }]}
                placeholder="Item name"
                placeholderTextColor={currentColors.textSecondary}
                value={favoriteName}
                onChangeText={setFavoriteName}
                autoFocus
              />

              <View style={styles.modalRow}>
                <TextInput
                  style={[styles.input, styles.inputSmall, {
                    color: currentColors.text,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                    borderColor: currentColors.border,
                    marginRight: 12,
                  }]}
                  placeholder="Quantity"
                  placeholderTextColor={currentColors.textSecondary}
                  value={favoriteQuantity}
                  onChangeText={setFavoriteQuantity}
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.inputSmall, {
                    color: currentColors.text,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                    borderColor: currentColors.border,
                  }]}
                  placeholder="Unit"
                  placeholderTextColor={currentColors.textSecondary}
                  value={favoriteUnit}
                  onChangeText={setFavoriteUnit}
                />
              </View>

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton, { borderColor: currentColors.border, marginRight: 12 }]}
                  onPress={resetFavoriteForm}
                >
                  <Text style={[styles.cancelButtonText, { color: currentColors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: store.color }]}
                  onPress={handleSaveFavorite}
                  disabled={!favoriteName.trim()}
                >
                  <Text style={styles.saveButtonText}>
                    {editingFavorite ? 'Save' : 'Add Favorite'}
                  </Text>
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
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 16,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  tabContent: {
    flex: 1,
  },
  listCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  listIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  listContent: {
    flex: 1,
  },
  listName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  listDate: {
    fontSize: 14,
  },
  listActionButton: {
    padding: 8,
    borderRadius: 10,
    marginLeft: 12,
  },
  favoriteCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  favoriteContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  favoriteContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  favoriteIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteText: {
    flex: 1,
    marginLeft: 12,
  },
  favoriteName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  favoriteUnit: {
    fontSize: 14,
  },
  favoriteActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteActionButton: {
    padding: 8,
    borderRadius: 10,
    marginLeft: 8,
  },
  aisleCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  aisleNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  aisleNumberText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  aisleName: {
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 40,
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
    minHeight: 250,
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
  inputSmall: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
  },
  modalRow: {
    flexDirection: 'row',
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
  saveButton: {
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
