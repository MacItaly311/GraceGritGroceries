
import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable,
  TextInput,
  Modal,
  Alert,
  useColorScheme,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { useStores, useLists, useItems, useUndo, usePantry, useFavorites } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import { Item, FilterTag, SortOrder } from '@/types';
import * as Haptics from 'expo-haptics';
import { parseMultilineText, sortItems, filterItemsByTags, generateSuggestions } from '@/utils/parseUtils';
import { confirmAsync } from '@/utils/confirm';

export default function ListScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { stores } = useStores();
  const { lists } = useLists();
  const { items, createItem, updateItem, deleteItem, toggleItemChecked, clearCheckedItems } = useItems(id as string);
  const { undo } = useUndo();
  const { pantryItems } = usePantry();
  const { createFavorite, updateFavorite, deleteFavorite: removeFavorite } = useFavorites();
  
  const [showAddItem, setShowAddItem] = useState(false);
  const [showMultiAdd, setShowMultiAdd] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemUnit, setItemUnit] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | undefined>(undefined);
  const [itemAisle, setItemAisle] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemSize, setItemSize] = useState('');
  const [itemPriority, setItemPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  const [multiAddText, setMultiAddText] = useState('');
  const [sortBy, setSortBy] = useState<SortOrder>('custom');
  const [filterTags, setFilterTags] = useState<FilterTag[]>([]);
  const [showUndoSnackbar, setShowUndoSnackbar] = useState(false);

  const list = lists.find(l => l.id === id);
  const store = list ? stores.find(s => s.id === list.storeId) : undefined;

  const availableTags: FilterTag[] = ['organic', 'gluten-free', 'kid-friendly', 'vegan', 'dairy-free'];

  // Filter and sort items
  const processedItems = useMemo(() => {
    let filtered = filterTags.length > 0 ? filterItemsByTags(items, filterTags) : items;
    return sortItems(filtered, sortBy, store?.aisleOrder);
  }, [items, filterTags, sortBy, store?.aisleOrder]);

  const uncheckedItems = processedItems.filter(item => !item.isChecked);
  const checkedItems = processedItems.filter(item => item.isChecked);

  // Generate suggestions
  const suggestions = useMemo(() => {
    const recentItems = items.filter(i => i.lastPurchased && Date.now() - i.lastPurchased < 30 * 24 * 60 * 60 * 1000);
    return generateSuggestions(pantryItems, recentItems, []);
  }, [pantryItems, items]);

  if (!list || !store) {
    return (
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <Text style={[styles.errorText, { color: currentColors.text }]}>List not found</Text>
      </View>
    );
  }

  const handleMultiAdd = () => {
    if (multiAddText.trim()) {
      const parsedItems = parseMultilineText(multiAddText);
      parsedItems.forEach(parsed => {
        createItem(
          parsed.name,
          parsed.quantity,
          parsed.unit,
          parsed.note,
          false,
          false,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          itemPriority,
          undefined
        );
      });
      setMultiAddText('');
      setShowMultiAdd(false);
      Alert.alert('Success', `Added ${parsedItems.length} items to your list`);
    }
  };

  const handleAddItem = () => {
    if (!itemName.trim()) {
      return;
    }

    const trimmedName = itemName.trim();
    const quantityValue = parseFloat(itemQuantity) || 1;
    const unitValue = itemUnit.trim();
    const noteValue = itemNote.trim();
    let nextFavoriteId = favoriteId;

    if (isFavorite) {
      if (nextFavoriteId) {
        updateFavorite(nextFavoriteId, {
          name: trimmedName,
          quantity: quantityValue,
          unit: unitValue,
        });
      } else {
        const favorite = createFavorite(trimmedName, unitValue, quantityValue);
        nextFavoriteId = favorite.id;
      }
    } else if (nextFavoriteId) {
      removeFavorite(nextFavoriteId);
      nextFavoriteId = undefined;
    }

    if (editingItem) {
      updateItem(editingItem.id, {
        name: trimmedName,
        quantity: quantityValue,
        unit: unitValue,
        note: noteValue,
        isFavorite,
        favoriteId: nextFavoriteId,
        aisle: itemAisle,
        price: itemPrice ? parseFloat(itemPrice) : undefined,
        size: itemSize,
        priority: itemPriority,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      });
    } else {
      createItem(
        trimmedName,
        quantityValue,
        unitValue,
        noteValue,
        false,
        isFavorite,
        itemAisle,
        selectedTags.length > 0 ? selectedTags : undefined,
        itemPrice ? parseFloat(itemPrice) : undefined,
        itemSize,
        undefined,
        itemPriority,
        nextFavoriteId
      );
    }

    setFavoriteId(nextFavoriteId);
    resetForm();
  };

  const resetForm = () => {
    setItemName('');
    setItemQuantity('1');
    setItemUnit('');
    setItemNote('');
    setIsFavorite(false);
    setItemAisle('');
    setItemPrice('');
    setItemSize('');
    setItemPriority('medium');
    setSelectedTags([]);
    setFavoriteId(undefined);
    setEditingItem(null);
    setShowAddItem(false);
  };

  const handleEditItem = (item: Item) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemQuantity(item.quantity.toString());
    setItemUnit(item.unit);
    setItemNote(item.note);
    setIsFavorite(item.isFavorite);
    setFavoriteId(item.favoriteId);
    setItemAisle(item.aisle || '');
    setItemPrice(item.price?.toString() || '');
    setItemSize(item.size || '');
    setItemPriority(item.priority || 'medium');
    setSelectedTags(item.tags || []);
    setShowAddItem(true);
  };

  const handleDeleteItem = async (itemId: string, itemName: string) => {
    const confirmed = await confirmAsync({
      title: 'Delete Item',
      message: `Delete "${itemName}" from this list?`,
    });

    if (!confirmed) {
      return;
    }

    deleteItem(itemId);
    setShowUndoSnackbar(true);
    setTimeout(() => setShowUndoSnackbar(false), 3000);
  };

  const handleClearChecked = async () => {
    if (checkedItems.length === 0) return;

    const confirmed = await confirmAsync({
      title: 'Clear Completed Items',
      message: `Remove ${checkedItems.length} completed ${checkedItems.length === 1 ? 'item' : 'items'}?`,
      confirmText: 'Clear',
    });

    if (!confirmed) {
      return;
    }

    clearCheckedItems();
    setShowUndoSnackbar(true);
    setTimeout(() => setShowUndoSnackbar(false), 3000);
  };

  const handleUndo = () => {
    const success = undo();
    if (success) {
      setShowUndoSnackbar(false);
      Alert.alert('Undone', 'Last action has been undone');
    }
  };

  const handleToggleCheck = (itemId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleItemChecked(itemId);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const toggleFilterTag = (tag: FilterTag) => {
    setFilterTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const renderItem = (item: Item) => (
    <Pressable
      key={item.id}
      onPress={() => handleToggleCheck(item.id)}
      onLongPress={() => handleEditItem(item)}
    >
      <GlassView
        style={[
          styles.itemCard,
          item.isChecked && styles.itemCardChecked,
          item.priority === 'high' && styles.itemCardHighPriority,
          Platform.OS !== 'ios' && { 
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
          }
        ]}
        glassEffectStyle="regular"
      >
        <Pressable
          onPress={() => handleToggleCheck(item.id)}
          style={[
            styles.checkbox,
            { borderColor: store.color },
            item.isChecked && { backgroundColor: store.color }
          ]}
        >
          {item.isChecked && (
            <IconSymbol name="checkmark" color="white" size={18} />
          )}
        </Pressable>
        
        <View style={styles.itemContent}>
          <View style={styles.itemHeader}>
            <Text style={[
              styles.itemName,
              { color: currentColors.text },
              item.isChecked && styles.itemNameChecked
            ]}>
              {item.name}
            </Text>
            {item.isFavorite && (
              <IconSymbol name="star.fill" color={colors.warning} size={16} />
            )}
            {item.priority === 'high' && (
              <IconSymbol name="exclamationmark.circle.fill" color={colors.error} size={16} />
            )}
          </View>
          <Text style={[styles.itemQuantity, { color: currentColors.textSecondary }]}>
            {item.quantity} {item.unit}
            {item.size && ` - ${item.size}`}
            {item.price && ` - $${item.price.toFixed(2)}`}
          </Text>
          {item.note ? (
            <Text style={[styles.itemNote, { color: currentColors.textSecondary }]}>
              {item.note}
            </Text>
          ) : null}
          {item.aisle && (
            <Text style={[styles.itemAisle, { color: store.color }]}>
              Aisle: {item.aisle}
            </Text>
          )}
          {item.tags && item.tags.length > 0 && (
            <View style={styles.tagContainer}>
              {item.tags.map(tag => (
                <View key={tag} style={[styles.tag, { backgroundColor: currentColors.primary + '20' }]}>
                  <Text style={[styles.tagText, { color: currentColors.primary }]}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <Pressable
          onPress={() => handleDeleteItem(item.id, item.name)}
          style={styles.deleteButton}
        >
          <IconSymbol name="trash" color={colors.error} size={20} />
        </Pressable>
      </GlassView>
    </Pressable>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: list.name,
          headerStyle: {
            backgroundColor: store.color,
          },
          headerTintColor: 'white',
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setShowFilters(true)}
                style={styles.headerButton}
              >
                <IconSymbol name="line.3.horizontal.decrease.circle" color="white" size={24} />
              </Pressable>
              <Pressable
                onPress={() => router.push(`/trip/${list.id}`)}
                style={styles.headerButton}
              >
                <IconSymbol name="play.fill" color="white" size={24} />
              </Pressable>
            </View>
          ),
        }}
      />
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        {/* Quick Actions Bar */}
        <View style={[styles.quickActions, { borderBottomColor: currentColors.border }]}>
          <Pressable
            style={styles.quickActionButton}
            onPress={() => setShowMultiAdd(true)}
          >
            <IconSymbol name="doc.text" color={currentColors.primary} size={20} />
            <Text style={[styles.quickActionText, { color: currentColors.text }]}>Multi-Add</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            onPress={() => setShowSuggestions(true)}
          >
            <IconSymbol name="lightbulb" color={currentColors.primary} size={20} />
            <Text style={[styles.quickActionText, { color: currentColors.text }]}>Suggestions</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            onPress={handleClearChecked}
            disabled={checkedItems.length === 0}
          >
            <IconSymbol name="trash" color={checkedItems.length > 0 ? colors.error : currentColors.textSecondary} size={20} />
            <Text style={[styles.quickActionText, { color: checkedItems.length > 0 ? currentColors.text : currentColors.textSecondary }]}>
              Clear ({checkedItems.length})
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Active Filters */}
          {filterTags.length > 0 && (
            <View style={styles.activeFilters}>
              <Text style={[styles.activeFiltersLabel, { color: currentColors.textSecondary }]}>
                Filters:
              </Text>
              {filterTags.map(tag => (
                <Pressable
                  key={tag}
                  style={[styles.filterChip, { backgroundColor: currentColors.primary }]}
                  onPress={() => toggleFilterTag(tag)}
                >
                  <Text style={styles.filterChipText}>{tag}</Text>
                  <IconSymbol name="xmark" color="white" size={14} />
                </Pressable>
              ))}
            </View>
          )}

          {/* Unchecked Items */}
          {uncheckedItems.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
                To Buy ({uncheckedItems.length})
              </Text>
              {uncheckedItems.map(renderItem)}
            </View>
          )}

          {/* Checked Items */}
          {checkedItems.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: currentColors.textSecondary }]}>
                Completed ({checkedItems.length})
              </Text>
              {checkedItems.map(renderItem)}
            </View>
          )}

          {items.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol name="cart" color={currentColors.textSecondary} size={64} />
              <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
                No items yet
              </Text>
              <Text style={[styles.emptyStateSubtext, { color: currentColors.textSecondary }]}>
                Tap + to add items or try Multi-Add
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Floating Add Button */}
        <Pressable
          style={[styles.fab, { backgroundColor: store.color }]}
          onPress={() => setShowAddItem(true)}
        >
          <IconSymbol name="plus" color="white" size={28} />
        </Pressable>

        {/* Undo Snackbar */}
        {showUndoSnackbar && (
          <View style={[styles.snackbar, { backgroundColor: currentColors.card }]}>
            <Text style={[styles.snackbarText, { color: currentColors.text }]}>
              Item deleted
            </Text>
            <Pressable onPress={handleUndo}>
              <Text style={[styles.snackbarAction, { color: currentColors.primary }]}>
                UNDO
              </Text>
            </Pressable>
          </View>
        )}

        {/* Add/Edit Item Modal */}
        <Modal
          visible={showAddItem}
          animationType="slide"
          transparent={true}
          onRequestClose={resetForm}
        >
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={styles.modalScrollContent}>
              <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                    {editingItem ? 'Edit Item' : 'Add Item'}
                  </Text>
                  <Pressable onPress={resetForm}>
                    <IconSymbol name="xmark" color={currentColors.text} size={24} />
                  </Pressable>
                </View>

                <TextInput
                  style={[styles.input, { 
                    color: currentColors.text,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                    borderColor: currentColors.border
                  }]}
                  placeholder="Item name (e.g., 2x bananas – ripe)"
                  placeholderTextColor={currentColors.textSecondary}
                  value={itemName}
                  onChangeText={setItemName}
                  autoFocus
                />

                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, styles.inputSmall, { 
                      color: currentColors.text,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                      borderColor: currentColors.border
                    }]}
                    placeholder="Qty"
                    placeholderTextColor={currentColors.textSecondary}
                    value={itemQuantity}
                    onChangeText={setItemQuantity}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.input, styles.inputLarge, { 
                      color: currentColors.text,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                      borderColor: currentColors.border
                    }]}
                    placeholder="Unit (e.g., lbs, each)"
                    placeholderTextColor={currentColors.textSecondary}
                    value={itemUnit}
                    onChangeText={setItemUnit}
                  />
                </View>

                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, styles.inputSmall, { 
                      color: currentColors.text,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                      borderColor: currentColors.border
                    }]}
                    placeholder="Price"
                    placeholderTextColor={currentColors.textSecondary}
                    value={itemPrice}
                    onChangeText={setItemPrice}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.input, styles.inputLarge, { 
                      color: currentColors.text,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                      borderColor: currentColors.border
                    }]}
                    placeholder="Size (e.g., 16 oz)"
                    placeholderTextColor={currentColors.textSecondary}
                    value={itemSize}
                    onChangeText={setItemSize}
                  />
                </View>

                {store.aisleOrder && store.aisleOrder.length > 0 && (
                  <View style={styles.aisleSelector}>
                    <Text style={[styles.label, { color: currentColors.text }]}>Aisle</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={styles.aisleOptions}>
                        {store.aisleOrder.map(aisle => (
                          <Pressable
                            key={aisle}
                            style={[
                              styles.aisleOption,
                              { borderColor: currentColors.border },
                              itemAisle === aisle && { backgroundColor: store.color, borderColor: store.color }
                            ]}
                            onPress={() => setItemAisle(itemAisle === aisle ? '' : aisle)}
                          >
                            <Text style={[
                              styles.aisleOptionText,
                              { color: currentColors.text },
                              itemAisle === aisle && { color: 'white' }
                            ]}>
                              {aisle}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                )}

                <View style={styles.prioritySelector}>
                  <Text style={[styles.label, { color: currentColors.text }]}>Priority</Text>
                  <View style={styles.priorityOptions}>
                    {(['low', 'medium', 'high'] as const).map(priority => (
                      <Pressable
                        key={priority}
                        style={[
                          styles.priorityOption,
                          { borderColor: currentColors.border },
                          itemPriority === priority && { backgroundColor: currentColors.primary, borderColor: currentColors.primary }
                        ]}
                        onPress={() => setItemPriority(priority)}
                      >
                        <Text style={[
                          styles.priorityOptionText,
                          { color: currentColors.text },
                          itemPriority === priority && { color: 'white' }
                        ]}>
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.tagsSelector}>
                  <Text style={[styles.label, { color: currentColors.text }]}>Tags</Text>
                  <View style={styles.tagsOptions}>
                    {availableTags.map(tag => (
                      <Pressable
                        key={tag}
                        style={[
                          styles.tagOption,
                          { borderColor: currentColors.border },
                          selectedTags.includes(tag) && { backgroundColor: currentColors.primary, borderColor: currentColors.primary }
                        ]}
                        onPress={() => toggleTag(tag)}
                      >
                        <Text style={[
                          styles.tagOptionText,
                          { color: currentColors.text },
                          selectedTags.includes(tag) && { color: 'white' }
                        ]}>
                          {tag}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <TextInput
                  style={[styles.input, styles.textArea, { 
                    color: currentColors.text,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                    borderColor: currentColors.border
                  }]}
                  placeholder="Notes (optional)"
                  placeholderTextColor={currentColors.textSecondary}
                  value={itemNote}
                  onChangeText={setItemNote}
                  multiline
                  numberOfLines={3}
                />

                <Pressable
                  style={styles.favoriteToggle}
                  onPress={() => setIsFavorite(!isFavorite)}
                >
                  <IconSymbol 
                    name={isFavorite ? "star.fill" : "star"} 
                    color={isFavorite ? colors.warning : currentColors.textSecondary} 
                    size={24} 
                  />
                  <Text style={[styles.favoriteText, { color: currentColors.text }]}>
                    Mark as favorite
                  </Text>
                </Pressable>

                <View style={styles.modalButtons}>
                  <Pressable
                    style={[styles.modalButton, styles.cancelButton, { borderColor: currentColors.border }]}
                    onPress={resetForm}
                  >
                    <Text style={[styles.cancelButtonText, { color: currentColors.text }]}>
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.modalButton, styles.saveButton, { backgroundColor: store.color }]}
                    onPress={handleAddItem}
                    disabled={!itemName.trim()}
                  >
                    <Text style={styles.saveButtonText}>
                      {editingItem ? 'Update' : 'Add'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>

        {/* Multi-Add Modal */}
        <Modal
          visible={showMultiAdd}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowMultiAdd(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  Multi-Add Items
                </Text>
                <Pressable onPress={() => setShowMultiAdd(false)}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              <Text style={[styles.helpText, { color: currentColors.textSecondary }]}>
                Enter one item per line. Examples:{'\n'}
                · 2x bananas – ripe{'\n'}
                · 3 lbs chicken breast{'\n'}
                · milk
              </Text>

              <TextInput
                style={[styles.input, styles.multilineInput, { 
                  color: currentColors.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                  borderColor: currentColors.border
                }]}
                placeholder="Paste or type your list here..."
                placeholderTextColor={currentColors.textSecondary}
                value={multiAddText}
                onChangeText={setMultiAddText}
                multiline
                numberOfLines={10}
                autoFocus
              />

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton, { borderColor: currentColors.border }]}
                  onPress={() => setShowMultiAdd(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: currentColors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: store.color }]}
                  onPress={handleMultiAdd}
                  disabled={!multiAddText.trim()}
                >
                  <Text style={styles.saveButtonText}>Add All</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Filters Modal */}
        <Modal
          visible={showFilters}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowFilters(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  Sort & Filter
                </Text>
                <Pressable onPress={() => setShowFilters(false)}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              <Text style={[styles.label, { color: currentColors.text }]}>Sort By</Text>
              <View style={styles.sortOptions}>
                {(['custom', 'aisle', 'alphabetical', 'priority'] as SortOrder[]).map(option => (
                  <Pressable
                    key={option}
                    style={[
                      styles.sortOption,
                      { borderColor: currentColors.border },
                      sortBy === option && { backgroundColor: currentColors.primary, borderColor: currentColors.primary }
                    ]}
                    onPress={() => setSortBy(option)}
                  >
                    <Text style={[
                      styles.sortOptionText,
                      { color: currentColors.text },
                      sortBy === option && { color: 'white' }
                    ]}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.label, { color: currentColors.text, marginTop: 24 }]}>Filter By Tags</Text>
              <View style={styles.filterOptions}>
                {availableTags.map(tag => (
                  <Pressable
                    key={tag}
                    style={[
                      styles.filterOption,
                      { borderColor: currentColors.border },
                      filterTags.includes(tag) && { backgroundColor: currentColors.primary, borderColor: currentColors.primary }
                    ]}
                    onPress={() => toggleFilterTag(tag)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      { color: currentColors.text },
                      filterTags.includes(tag) && { color: 'white' }
                    ]}>
                      {tag}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {filterTags.length > 0 && (
                <Pressable
                  style={[styles.clearFiltersButton, { borderColor: currentColors.border }]}
                  onPress={() => setFilterTags([])}
                >
                  <Text style={[styles.clearFiltersText, { color: currentColors.text }]}>
                    Clear All Filters
                  </Text>
                </Pressable>
              )}

              <Pressable
                style={[styles.modalButton, styles.saveButton, { backgroundColor: store.color, marginTop: 24 }]}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.saveButtonText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Suggestions Modal */}
        <Modal
          visible={showSuggestions}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowSuggestions(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  Suggestions
                </Text>
                <Pressable onPress={() => setShowSuggestions(false)}>
                  <IconSymbol name="xmark" color={currentColors.text} size={24} />
                </Pressable>
              </View>

              {suggestions.length > 0 ? (
                <ScrollView style={styles.suggestionsList}>
                  {suggestions.map((suggestion, index) => (
                    <Pressable
                      key={index}
                      style={[styles.suggestionItem, { borderBottomColor: currentColors.border }]}
                      onPress={() => {
                        setItemName(suggestion.split(' (')[0]);
                        setShowSuggestions(false);
                        setShowAddItem(true);
                      }}
                    >
                      <IconSymbol name="lightbulb.fill" color={colors.warning} size={20} />
                      <Text style={[styles.suggestionText, { color: currentColors.text }]}>
                        {suggestion}
                      </Text>
                      <IconSymbol name="plus.circle" color={currentColors.primary} size={24} />
                    </Pressable>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.emptyState}>
                  <IconSymbol name="lightbulb" color={currentColors.textSecondary} size={48} />
                  <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
                    No suggestions available
                  </Text>
                </View>
              )}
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
  quickActions: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
    alignItems: 'center',
  },
  activeFiltersLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  filterChipText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  itemCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemCardChecked: {
    opacity: 0.6,
  },
  itemCardHighPriority: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
  },
  itemQuantity: {
    fontSize: 14,
    marginBottom: 2,
  },
  itemNote: {
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  itemAisle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
    elevation: 8,
  },
  snackbar: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)',
    elevation: 4,
  },
  snackbarText: {
    fontSize: 16,
  },
  snackbarAction: {
    fontSize: 16,
    fontWeight: '700',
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
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '90%',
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
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputSmall: {
    flex: 1,
  },
  inputLarge: {
    flex: 2,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  multilineInput: {
    height: 200,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  aisleSelector: {
    marginBottom: 16,
  },
  aisleOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  aisleOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  aisleOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  prioritySelector: {
    marginBottom: 16,
  },
  priorityOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tagsSelector: {
    marginBottom: 16,
  },
  tagsOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  tagOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  favoriteToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    marginBottom: 24,
  },
  favoriteText: {
    fontSize: 16,
  },
  helpText: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  sortOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  sortOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  clearFiltersButton: {
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 16,
  },
  clearFiltersText: {
    fontSize: 16,
    fontWeight: '600',
  },
  suggestionsList: {
    maxHeight: 400,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  suggestionText: {
    flex: 1,
    fontSize: 16,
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
  saveButton: {
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 8,
  },
});
