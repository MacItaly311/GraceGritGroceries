
import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/utils/storage';
import { 
  Store, 
  ShoppingList, 
  Item, 
  Favorite, 
  PantryItem, 
  AppSettings,
  ListTemplate,
  Reminder,
  BarcodeItem
} from '@/types';

export function useStores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStores = useCallback(async () => {
    await storage.initialize();
    setStores(storage.getStores());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadStores();
    const unsubscribe = storage.addListener(() => {
      setStores(storage.getStores());
    });
    return unsubscribe;
  }, [loadStores]);

  const createStore = useCallback((name: string, color: string, aisleOrder: string[]) => {
    const store = storage.createStore(name, color, aisleOrder);
    setStores(storage.getStores());
    return store;
  }, []);

  const updateStore = useCallback((id: string, updates: Partial<Store>) => {
    const store = storage.updateStore(id, updates);
    setStores(storage.getStores());
    return store;
  }, []);

  const deleteStore = useCallback((id: string) => {
    storage.deleteStore(id);
    setStores(storage.getStores());
  }, []);

  return { stores, loading, createStore, updateStore, deleteStore, refresh: loadStores };
}

export function useLists(storeId?: string) {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [loading, setLoading] = useState(true);
  const scopedStoreId = storeId;

  const loadLists = useCallback(async () => {
    await storage.initialize();
    setLists(storage.getLists(scopedStoreId));
    setLoading(false);
  }, [scopedStoreId]);

  useEffect(() => {
    loadLists();
    const unsubscribe = storage.addListener(() => {
      setLists(storage.getLists(scopedStoreId));
    });
    return unsubscribe;
  }, [loadLists, scopedStoreId]);

  const createList = useCallback((storeId: string, name: string) => {
    const list = storage.createList(storeId, name);
    setLists(storage.getLists(scopedStoreId));
    return list;
  }, [scopedStoreId]);

  const updateList = useCallback((id: string, updates: Partial<ShoppingList>) => {
    const list = storage.updateList(id, updates);
    setLists(storage.getLists(scopedStoreId));
    return list;
  }, [scopedStoreId]);

  const deleteList = useCallback((id: string) => {
    storage.deleteList(id);
    setLists(storage.getLists(scopedStoreId));
  }, [scopedStoreId]);

  return { lists, loading, createList, updateList, deleteList, refresh: loadLists };
}

export function useItems(listId: string) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    await storage.initialize();
    setItems(storage.getItems(listId));
    setLoading(false);
  }, [listId]);

  useEffect(() => {
    loadItems();
    const unsubscribe = storage.addListener(() => {
      setItems(storage.getItems(listId));
    });
    return unsubscribe;
  }, [loadItems, listId]);

  const createItem = useCallback((
    name: string,
    quantity: number,
    unit: string,
    note: string,
    isChecked: boolean = false,
    isFavorite: boolean = false,
    aisle?: string,
    tags?: string[],
    price?: number,
    size?: string,
    barcode?: string,
    priority?: 'low' | 'medium' | 'high',
    favoriteId?: string
  ) => {
    const item = storage.createItem(
      listId, name, quantity, unit, note, isChecked, isFavorite, 
      aisle, tags, price, size, barcode, priority, favoriteId
    );
    setItems(storage.getItems(listId));
    return item;
  }, [listId]);

  const updateItem = useCallback((id: string, updates: Partial<Item>) => {
    const item = storage.updateItem(id, updates);
    setItems(storage.getItems(listId));
    return item;
  }, [listId]);

  const deleteItem = useCallback((id: string) => {
    storage.deleteItem(id);
    setItems(storage.getItems(listId));
  }, [listId]);

  const toggleItemChecked = useCallback((id: string) => {
    const item = storage.getItem(id);
    if (item) {
      storage.updateItem(id, { 
        isChecked: !item.isChecked,
        lastPurchased: !item.isChecked ? Date.now() : item.lastPurchased
      });
      setItems(storage.getItems(listId));
    }
  }, [listId]);

  const clearCheckedItems = useCallback(() => {
    storage.clearCheckedItems(listId);
    setItems(storage.getItems(listId));
  }, [listId]);

  return { 
    items, 
    loading, 
    createItem, 
    updateItem, 
    deleteItem, 
    toggleItemChecked,
    clearCheckedItems,
    refresh: loadItems 
  };
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    await storage.initialize();
    setFavorites(storage.getFavorites());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadFavorites();
    const unsubscribe = storage.addListener(() => {
      setFavorites(storage.getFavorites());
    });
    return unsubscribe;
  }, [loadFavorites]);

  const createFavorite = useCallback((name: string, unit: string, quantity: number, barcode?: string) => {
    const favorite = storage.createFavorite(name, unit, quantity, barcode);
    setFavorites(storage.getFavorites());
    return favorite;
  }, []);

  const deleteFavorite = useCallback((id: string) => {
    storage.deleteFavorite(id);
    setFavorites(storage.getFavorites());
  }, []);

  const updateFavorite = useCallback((id: string, updates: Partial<Favorite>) => {
    const favorite = storage.updateFavorite(id, updates);
    setFavorites(storage.getFavorites());
    return favorite;
  }, []);

  return { favorites, loading, createFavorite, updateFavorite, deleteFavorite, refresh: loadFavorites };
}

export function usePantry() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPantryItems = useCallback(async () => {
    await storage.initialize();
    setPantryItems(storage.getPantryItems());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPantryItems();
    const unsubscribe = storage.addListener(() => {
      setPantryItems(storage.getPantryItems());
    });
    return unsubscribe;
  }, [loadPantryItems]);

  const createPantryItem = useCallback((
    name: string, 
    quantity: number, 
    unit: string, 
    lowStockThreshold: number,
    barcode?: string
  ) => {
    const item = storage.createPantryItem(name, quantity, unit, lowStockThreshold, barcode);
    setPantryItems(storage.getPantryItems());
    return item;
  }, []);

  const updatePantryItem = useCallback((id: string, updates: Partial<PantryItem>) => {
    const item = storage.updatePantryItem(id, updates);
    setPantryItems(storage.getPantryItems());
    return item;
  }, []);

  const deletePantryItem = useCallback((id: string) => {
    storage.deletePantryItem(id);
    setPantryItems(storage.getPantryItems());
  }, []);

  const getLowStockItems = useCallback(() => {
    return storage.getLowStockItems();
  }, []);

  return { 
    pantryItems, 
    loading, 
    createPantryItem, 
    updatePantryItem, 
    deletePantryItem,
    getLowStockItems,
    refresh: loadPantryItems 
  };
}

export function useTemplates() {
  const [templates, setTemplates] = useState<ListTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTemplates = useCallback(async () => {
    await storage.initialize();
    setTemplates(storage.getTemplates());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTemplates();
    const unsubscribe = storage.addListener(() => {
      setTemplates(storage.getTemplates());
    });
    return unsubscribe;
  }, [loadTemplates]);

  const createTemplate = useCallback((name: string, items: any[]) => {
    const template = storage.createTemplate(name, items);
    setTemplates(storage.getTemplates());
    return template;
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    storage.deleteTemplate(id);
    setTemplates(storage.getTemplates());
  }, []);

  const applyTemplate = useCallback((templateId: string, listId: string) => {
    return storage.applyTemplate(templateId, listId);
  }, []);

  return { templates, loading, createTemplate, deleteTemplate, applyTemplate, refresh: loadTemplates };
}

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReminders = useCallback(async () => {
    await storage.initialize();
    setReminders(storage.getReminders());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReminders();
    const unsubscribe = storage.addListener(() => {
      setReminders(storage.getReminders());
    });
    return unsubscribe;
  }, [loadReminders]);

  const createReminder = useCallback((reminder: Omit<Reminder, 'id' | 'createdAt'>) => {
    const newReminder = storage.createReminder(reminder);
    setReminders(storage.getReminders());
    return newReminder;
  }, []);

  const deleteReminder = useCallback((id: string) => {
    storage.deleteReminder(id);
    setReminders(storage.getReminders());
  }, []);

  return { reminders, loading, createReminder, deleteReminder, refresh: loadReminders };
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>({
    hideChecked: false,
    darkMode: false,
    startInTripMode: false,
    defaultSortOrder: 'custom',
    autoHideCheckedInTrip: false,
    hapticFeedback: true,
    soundFeedback: false,
    textSize: 'medium',
    highContrast: false,
    keepScreenAwake: true,
    enableNotifications: true,
    enableLocationAlerts: false,
  });

  const loadSettings = useCallback(async () => {
    await storage.initialize();
    setSettings(storage.getSettings());
  }, []);

  useEffect(() => {
    loadSettings();
    const unsubscribe = storage.addListener(() => {
      setSettings(storage.getSettings());
    });
    return unsubscribe;
  }, [loadSettings]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    const newSettings = storage.updateSettings(updates);
    setSettings(newSettings);
    return newSettings;
  }, []);

  return { settings, updateSettings };
}

export function useUndo() {
  const undo = useCallback(() => {
    return storage.undo();
  }, []);

  return { undo };
}

export function useBarcodes() {
  const saveBarcodeItem = useCallback((barcode: string, name: string, unit: string, quantity: number) => {
    return storage.saveBarcodeItem(barcode, name, unit, quantity);
  }, []);

  const getBarcodeItem = useCallback((barcode: string) => {
    return storage.getBarcodeItem(barcode);
  }, []);

  return { saveBarcodeItem, getBarcodeItem };
}
