
import React, { useState } from 'react';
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
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { GlassView } from 'expo-glass-effect';
import { usePantry, useStores, useLists } from '@/hooks/useStorage';
import { colors, darkColors } from '@/styles/commonStyles';
import { PantryItem } from '@/types';
import { confirmAsync } from '@/utils/confirm';

export default function PantryScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentColors = isDark ? darkColors : colors;
  
  const { pantryItems, createPantryItem, updatePantryItem, deletePantryItem, getLowStockItems } = usePantry();
  const { stores } = useStores();
  const { lists, createList } = useLists();
  
  const [showAddItem, setShowAddItem] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [itemUnit, setItemUnit] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('');

  const lowStockItems = getLowStockItems();

  const handleAddItem = () => {
    if (itemName.trim() && itemQuantity && lowStockThreshold) {
      if (editingItem) {
        updatePantryItem(editingItem.id, {
          name: itemName.trim(),
          quantity: parseFloat(itemQuantity),
          unit: itemUnit.trim(),
          lowStockThreshold: parseFloat(lowStockThreshold),
        });
      } else {
        createPantryItem(
          itemName.trim(),
          parseFloat(itemQuantity),
          itemUnit.trim(),
          parseFloat(lowStockThreshold)
        );
      }
      resetForm();
    }
  };

  const resetForm = () => {
    setItemName('');
    setItemQuantity('');
    setItemUnit('');
    setLowStockThreshold('');
    setEditingItem(null);
    setShowAddItem(false);
  };

  const handleEditItem = (item: PantryItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemQuantity(item.quantity.toString());
    setItemUnit(item.unit);
    setLowStockThreshold(item.lowStockThreshold.toString());
    setShowAddItem(true);
  };

  const handleDeleteItem = async (itemId: string, itemName: string) => {
    const confirmed = await confirmAsync({
      title: 'Delete Pantry Item',
      message: `Remove "${itemName}" from your pantry?`,
      confirmText: 'Delete',
    });

    if (!confirmed) {
      return;
    }

    deletePantryItem(itemId);
  };

  const handleAddLowStockToList = () => {
    if (lowStockItems.length === 0) {
      Alert.alert('No Low Stock Items', 'All pantry items are well stocked!');
      return;
    }

    if (stores.length === 0) {
      Alert.alert('No Stores', 'Please create a store first.');
      return;
    }

    // Show store selection
    Alert.alert(
      'Add to List',
      'Select a store to add low-stock items:',
      [
        ...stores.map(store => ({
          text: store.name,
          onPress: () => {
            // Create or use existing list
            const storeLists = lists.filter(l => l.storeId === store.id);
            if (storeLists.length > 0) {
              // Use first list
              router.push(`/list/${storeLists[0].id}`);
            } else {
              // Create new list
              const newList = createList(store.id, 'Pantry Restock');
              router.push(`/list/${newList.id}`);
            }
          }
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const renderPantryItem = (item: PantryItem) => {
    const isLowStock = item.quantity <= item.lowStockThreshold;
    
    return (
      <Pressable
        key={item.id}
        onPress={() => handleEditItem(item)}
        onLongPress={() => handleDeleteItem(item.id, item.name)}
      >
        <GlassView
          style={[
            styles.itemCard,
            isLowStock && styles.itemCardLowStock,
            Platform.OS !== 'ios' && { 
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)' 
            }
          ]}
          glassEffectStyle="regular"
        >
          <View style={[
            styles.statusIndicator,
            { backgroundColor: isLowStock ? colors.warning : colors.success }
          ]} />
          
          <View style={styles.itemContent}>
            <View style={styles.itemHeader}>
              <Text style={[styles.itemName, { color: currentColors.text }]}>
                {item.name}
              </Text>
              {isLowStock && (
                <View style={[styles.lowStockBadge, { backgroundColor: colors.warning }]}>
                  <Text style={styles.lowStockText}>Low</Text>
                </View>
              )}
            </View>
            <Text style={[styles.itemQuantity, { color: currentColors.textSecondary }]}>
              Current: {item.quantity} {item.unit}
            </Text>
            <Text style={[styles.itemThreshold, { color: currentColors.textSecondary }]}>
              Restock at: {item.lowStockThreshold} {item.unit}
            </Text>
          </View>

          <View style={styles.itemActions}>
            <Pressable
              onPress={() => {
                const newQty = Math.max(0, item.quantity - 1);
                updatePantryItem(item.id, { quantity: newQty });
              }}
              style={[styles.actionButton, { backgroundColor: colors.error + '20' }]}
            >
              <IconSymbol name="minus" color={colors.error} size={20} />
            </Pressable>
            <Pressable
              onPress={() => {
                updatePantryItem(item.id, { quantity: item.quantity + 1 });
              }}
              style={[styles.actionButton, { backgroundColor: colors.success + '20' }]}
            >
              <IconSymbol name="plus" color={colors.success} size={20} />
            </Pressable>
          </View>
        </GlassView>
      </Pressable>
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Pantry',
          headerRight: () => (
            <Pressable
              onPress={() => setShowAddItem(true)}
              style={styles.headerButton}
            >
              <IconSymbol name="plus" color={currentColors.primary} size={24} />
            </Pressable>
          ),
        }}
      />
      <View style={[styles.container, { backgroundColor: currentColors.background }]}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS !== 'ios' && styles.scrollContentWithTabBar
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <GlassView
              style={[
                styles.alertCard,
                Platform.OS !== 'ios' && { 
                  backgroundColor: isDark ? 'rgba(255,152,0,0.1)' : 'rgba(255,152,0,0.1)' 
                }
              ]}
              glassEffectStyle="regular"
            >
              <IconSymbol name="exclamationmark.triangle.fill" color={colors.warning} size={32} />
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: currentColors.text }]}>
                  {lowStockItems.length} {lowStockItems.length === 1 ? 'item' : 'items'} running low
                </Text>
                <Text style={[styles.alertSubtitle, { color: currentColors.textSecondary }]}>
                  Time to restock your pantry
                </Text>
              </View>
              <Pressable
                style={[styles.alertButton, { backgroundColor: colors.warning }]}
                onPress={handleAddLowStockToList}
              >
                <Text style={styles.alertButtonText}>Add to List</Text>
              </Pressable>
            </GlassView>
          )}

          <View style={styles.addButtonRow}>
            <Pressable
              onPress={() => setShowAddItem(true)}
              style={[styles.inlineFab, { backgroundColor: currentColors.primary }]}
              accessibilityLabel="Add pantry item"
            >
              <IconSymbol name="plus" color="white" size={24} />
            </Pressable>
          </View>

          {/* Pantry Items */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentColors.text }]}>
              All Items ({pantryItems.length})
            </Text>
            {pantryItems.map(renderPantryItem)}
          </View>

          {pantryItems.length === 0 && (
            <View style={styles.emptyState}>
              <IconSymbol name="archivebox" color={currentColors.textSecondary} size={64} />
              <Text style={[styles.emptyStateText, { color: currentColors.textSecondary }]}>
                No pantry items yet
              </Text>
              <Text style={[styles.emptyStateSubtext, { color: currentColors.textSecondary }]}>
                Track what you have at home
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Add/Edit Item Modal */}
        <Modal
          visible={showAddItem}
          animationType="slide"
          transparent={true}
          onRequestClose={resetForm}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: currentColors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: currentColors.text }]}>
                  {editingItem ? 'Edit Pantry Item' : 'Add Pantry Item'}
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
                placeholder="Item name"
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
                  placeholder="Quantity"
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
                  placeholder="Unit (e.g., lbs, cups)"
                  placeholderTextColor={currentColors.textSecondary}
                  value={itemUnit}
                  onChangeText={setItemUnit}
                />
              </View>

              <TextInput
                style={[styles.input, { 
                  color: currentColors.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
                  borderColor: currentColors.border
                }]}
                placeholder="Low stock threshold"
                placeholderTextColor={currentColors.textSecondary}
                value={lowStockThreshold}
                onChangeText={setLowStockThreshold}
                keyboardType="numeric"
              />

              <Text style={[styles.helpText, { color: currentColors.textSecondary }]}>
                You&apos;ll be notified when quantity drops to or below this threshold
              </Text>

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
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: currentColors.primary }]}
                  onPress={handleAddItem}
                  disabled={!itemName.trim() || !itemQuantity || !lowStockThreshold}
                >
                  <Text style={styles.saveButtonText}>
                    {editingItem ? 'Update' : 'Add'}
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
  scrollContent: {
    padding: 16,
  },
  scrollContentWithTabBar: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  alertCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  alertSubtitle: {
    fontSize: 14,
  },
  alertButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  alertButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  itemCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemCardLowStock: {
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
  },
  lowStockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lowStockText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  itemQuantity: {
    fontSize: 15,
    marginBottom: 2,
  },
  itemThreshold: {
    fontSize: 13,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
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
  headerButton: {
    padding: 8,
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
  addButtonRow: {
    alignItems: 'flex-end',
    marginBottom: 16,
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
    minHeight: 400,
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
  helpText: {
    fontSize: 14,
    marginBottom: 24,
    fontStyle: 'italic',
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
});
