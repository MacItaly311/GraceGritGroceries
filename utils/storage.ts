
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Store, 
  ShoppingList, 
  Item, 
  Favorite, 
  PantryItem, 
  AppSettings,
  ListTemplate,
  Reminder,
  UndoAction,
  BarcodeItem,
  SyncMetadata
} from '@/types';

// Enhanced storage manager with offline-first sync capabilities
class StorageManager {
  private stores: Store[] = [];
  private lists: ShoppingList[] = [];
  private items: Item[] = [];
  private favorites: Favorite[] = [];
  private pantryItems: PantryItem[] = [];
  private templates: ListTemplate[] = [];
  private reminders: Reminder[] = [];
  private barcodeItems: BarcodeItem[] = [];
  private undoStack: UndoAction[] = [];
  private settings: AppSettings = {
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
  };
  private syncMetadata: SyncMetadata = {
    lastSyncTime: 0,
    deviceId: '',
    version: 1,
  };
  private initialized = false;
  private listeners: Set<() => void> = new Set();

  async initialize() {
    if (this.initialized) return;
    
    console.log('Initializing enhanced storage...');
    
    try {
      // Try AsyncStorage first (mobile)
      const stored = await AsyncStorage.getItem('graceAndGritData');
      if (stored) {
        const data = JSON.parse(stored);
        this.loadData(data);
        console.log('Loaded data from AsyncStorage');
        this.initialized = true;
        return;
      }
    } catch (error) {
      console.log('AsyncStorage not available, trying localStorage');
    }

    // Fallback to localStorage (web)
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem('graceAndGritData');
        if (stored) {
          const data = JSON.parse(stored);
          this.loadData(data);
          console.log('Loaded data from localStorage');
          this.initialized = true;
          return;
        }
      } catch (error) {
        console.error('Error loading from localStorage:', error);
      }
    }

    // Initialize with seed data if no data exists
    if (this.stores.length === 0) {
      await this.seedData();
    }
    
    this.initialized = true;
    this.notifyListeners();
  }

  private loadData(data: any) {
    this.stores = data.stores || [];
    this.lists = data.lists || [];
    this.items = data.items || [];
    this.favorites = data.favorites || [];
    this.pantryItems = data.pantryItems || [];
    this.templates = data.templates || [];
    this.reminders = data.reminders || [];
    this.barcodeItems = data.barcodeItems || [];
    this.undoStack = data.undoStack || [];
    this.settings = data.settings || this.settings;
    this.syncMetadata = data.syncMetadata || this.syncMetadata;
  }

  async clearAllData() {
    this.stores = [];
    this.lists = [];
    this.items = [];
    this.favorites = [];
    this.pantryItems = [];
    this.templates = [];
    this.reminders = [];
    this.barcodeItems = [];
    this.undoStack = [];
    this.settings = {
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
    };
    this.syncMetadata = {
      lastSyncTime: 0,
      deviceId: '',
      version: 1,
    };

    try {
      await AsyncStorage.removeItem('graceAndGritData');
    } catch (error) {
      console.error('Failed to clear AsyncStorage:', error);
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem('graceAndGritData');
      } catch (error) {
        console.error('Failed to clear localStorage:', error);
      }
    }

    await this.save();
    this.notifyListeners();
  }

  private async seedData() {
    console.log('Seeding initial data...');
    
    // Create stores
    const costco = this.createStore('Costco', '#c62026', ['Produce', 'Meat', 'Dairy', 'Bakery', 'Frozen', 'Pantry']);
    const frys = this.createStore('Fry\'s', '#29abe2', ['Produce', 'Meat', 'Dairy', 'Bakery', 'Frozen', 'Pantry']);
    const sprouts = this.createStore('Sprouts', '#5cb85c', ['Produce', 'Meat', 'Dairy', 'Bakery', 'Frozen', 'Pantry']);
    const wholeFoods = this.createStore('Whole Foods', '#00674f', ['Produce', 'Meat', 'Dairy', 'Bakery', 'Frozen', 'Pantry']);
    const farmersMarket = this.createStore('Farmer\'s Market', '#ff9800', ['Produce', 'Flowers', 'Baked Goods']);

    // Create lists
    const weeklyCostco = this.createList(costco.id, 'Weekly Costco');
    const midweekSprouts = this.createList(sprouts.id, 'Midweek Sprouts');

    // Add items to Weekly Costco
    this.createItem(weeklyCostco.id, 'Organic Bananas', 2, 'bunches', 'Ripe', false, true, 'Produce');
    this.createItem(weeklyCostco.id, 'Rotisserie Chicken', 1, 'each', '', false, true, 'Meat');
    this.createItem(weeklyCostco.id, 'Paper Towels', 1, 'pack', 'Kirkland brand', false, true, 'Pantry');
    this.createItem(weeklyCostco.id, 'Sparkling Water', 2, 'cases', 'La Croix', false, true, 'Pantry');

    // Add items to Midweek Sprouts
    this.createItem(midweekSprouts.id, 'Baby Spinach', 1, 'bag', 'Organic', false, true, 'Produce');
    this.createItem(midweekSprouts.id, 'Eggs', 1, 'dozen', 'Free range', false, true, 'Dairy');
    this.createItem(midweekSprouts.id, 'Milk', 1, 'gallon', 'Whole milk', false, true, 'Dairy');

    // Create favorites
    this.createFavorite('Milk', 'gallon', 1);
    this.createFavorite('Eggs', 'dozen', 1);
    this.createFavorite('Bananas', 'bunch', 1);
    this.createFavorite('Spinach', 'bag', 1);
    this.createFavorite('Chicken', 'lb', 2);
    this.createFavorite('Paper Towels', 'pack', 1);
    this.createFavorite('Sparkling Water', 'case', 1);

    // Create pantry items
    this.createPantryItem('Flour', 5, 'lbs', 2);
    this.createPantryItem('Sugar', 3, 'lbs', 1);
    this.createPantryItem('Rice', 10, 'lbs', 3);
    this.createPantryItem('Olive Oil', 1, 'bottle', 0.5);

    await this.save();
  }

  private async save() {
    const data = {
      stores: this.stores,
      lists: this.lists,
      items: this.items,
      favorites: this.favorites,
      pantryItems: this.pantryItems,
      templates: this.templates,
      reminders: this.reminders,
      barcodeItems: this.barcodeItems,
      undoStack: this.undoStack.slice(-10), // Keep last 10 undo actions
      settings: this.settings,
      syncMetadata: {
        ...this.syncMetadata,
        lastSyncTime: Date.now(),
      },
    };

    try {
      // Try AsyncStorage first
      await AsyncStorage.setItem('graceAndGritData', JSON.stringify(data));
      console.log('Saved to AsyncStorage');
    } catch (error) {
      // Fallback to localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          localStorage.setItem('graceAndGritData', JSON.stringify(data));
          console.log('Saved to localStorage');
        } catch (e) {
          console.error('Error saving to localStorage:', error);
        }
      }
    }

    this.notifyListeners();
  }

  // Listener management for real-time updates
  addListener(callback: () => void) {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(callback => callback());
  }

  // Store methods
  createStore(name: string, color: string, aisleOrder: string[]): Store {
    const store: Store = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      color,
      aisleOrder,
      createdAt: Date.now(),
    };
    this.stores.push(store);
    this.save();
    return store;
  }

  getStores(): Store[] {
    return [...this.stores];
  }

  getStore(id: string): Store | undefined {
    return this.stores.find(s => s.id === id);
  }

  updateStore(id: string, updates: Partial<Store>): Store | undefined {
    const index = this.stores.findIndex(s => s.id === id);
    if (index !== -1) {
      this.stores[index] = { ...this.stores[index], ...updates };
      this.save();
      return this.stores[index];
    }
    return undefined;
  }

  deleteStore(id: string): boolean {
    const index = this.stores.findIndex(s => s.id === id);
    if (index !== -1) {
      this.stores.splice(index, 1);
      this.lists = this.lists.filter(l => l.storeId !== id);
      this.save();
      return true;
    }
    return false;
  }

  // List methods
  createList(storeId: string, name: string, isTemplate: boolean = false): ShoppingList {
    const list: ShoppingList = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      storeId,
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isTemplate,
    };
    this.lists.push(list);
    this.save();
    return list;
  }

  getLists(storeId?: string): ShoppingList[] {
    if (storeId) {
      return this.lists.filter(l => l.storeId === storeId && !l.isTemplate);
    }
    return this.lists.filter(l => !l.isTemplate);
  }

  getList(id: string): ShoppingList | undefined {
    return this.lists.find(l => l.id === id);
  }

  updateList(id: string, updates: Partial<ShoppingList>): ShoppingList | undefined {
    const index = this.lists.findIndex(l => l.id === id);
    if (index !== -1) {
      this.lists[index] = { ...this.lists[index], ...updates, updatedAt: Date.now() };
      this.save();
      return this.lists[index];
    }
    return undefined;
  }

  deleteList(id: string): boolean {
    const list = this.getList(id);
    if (list) {
      // Save to undo stack
      const items = this.getItems(id);
      this.undoStack.push({
        type: 'delete_list',
        data: { list, items },
        timestamp: Date.now(),
      });
    }

    const index = this.lists.findIndex(l => l.id === id);
    if (index !== -1) {
      this.lists.splice(index, 1);
      this.items = this.items.filter(i => i.listId !== id);
      this.save();
      return true;
    }
    return false;
  }

  // Item methods with enhanced features
  createItem(
    listId: string,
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
  ): Item {
    const item: Item = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      listId,
      name,
      quantity,
      unit,
      note,
      isChecked,
      isFavorite,
      aisle,
      order: this.items.filter(i => i.listId === listId).length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags,
      price,
      size,
      barcode,
      priority,
      favoriteId,
    };
    this.items.push(item);
    this.save();
    return item;
  }

  getItems(listId: string): Item[] {
    return this.items.filter(i => i.listId === listId).sort((a, b) => a.order - b.order);
  }

  getItem(id: string): Item | undefined {
    return this.items.find(i => i.id === id);
  }

  updateItem(id: string, updates: Partial<Item>): Item | undefined {
    const index = this.items.findIndex(i => i.id === id);
    if (index !== -1) {
      this.items[index] = { ...this.items[index], ...updates, updatedAt: Date.now() };
      this.save();
      return this.items[index];
    }
    return undefined;
  }

  deleteItem(id: string): boolean {
    const item = this.getItem(id);
    if (item) {
      // Save to undo stack
      this.undoStack.push({
        type: 'delete_item',
        data: item,
        timestamp: Date.now(),
      });
    }

    const index = this.items.findIndex(i => i.id === id);
    if (index !== -1) {
      this.items.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  clearCheckedItems(listId: string): boolean {
    const checkedItems = this.items.filter(i => i.listId === listId && i.isChecked);
    if (checkedItems.length > 0) {
      this.undoStack.push({
        type: 'clear_items',
        data: checkedItems,
        timestamp: Date.now(),
      });
      this.items = this.items.filter(i => !(i.listId === listId && i.isChecked));
      this.save();
      return true;
    }
    return false;
  }

  // Undo functionality
  undo(): boolean {
    const action = this.undoStack.pop();
    if (!action) return false;

    switch (action.type) {
      case 'delete_item':
        this.items.push(action.data);
        break;
      case 'delete_list':
        this.lists.push(action.data.list);
        this.items.push(...action.data.items);
        break;
      case 'clear_items':
        this.items.push(...action.data);
        break;
    }

    this.save();
    return true;
  }

  // Favorite methods
  createFavorite(name: string, unit: string, quantity: number, barcode?: string): Favorite {
    const favorite: Favorite = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      unit,
      quantity,
      createdAt: Date.now(),
      barcode,
      updatedAt: Date.now(),
    };
    this.favorites.push(favorite);
    this.save();
    return favorite;
  }

  getFavorites(): Favorite[] {
    return [...this.favorites];
  }

  updateFavorite(id: string, updates: Partial<Favorite>): Favorite | undefined {
    const index = this.favorites.findIndex(f => f.id === id);
    if (index !== -1) {
      this.favorites[index] = {
        ...this.favorites[index],
        ...updates,
        updatedAt: Date.now(),
      };
      this.save();
      return this.favorites[index];
    }
    return undefined;
  }

  deleteFavorite(id: string): boolean {
    const index = this.favorites.findIndex(f => f.id === id);
    if (index !== -1) {
      this.favorites.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  // Pantry methods
  createPantryItem(name: string, quantity: number, unit: string, lowStockThreshold: number, barcode?: string): PantryItem {
    const pantryItem: PantryItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      quantity,
      unit,
      lowStockThreshold,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      barcode,
    };
    this.pantryItems.push(pantryItem);
    this.save();
    return pantryItem;
  }

  getPantryItems(): PantryItem[] {
    return [...this.pantryItems];
  }

  getLowStockItems(): PantryItem[] {
    return this.pantryItems.filter(item => item.quantity <= item.lowStockThreshold);
  }

  updatePantryItem(id: string, updates: Partial<PantryItem>): PantryItem | undefined {
    const index = this.pantryItems.findIndex(p => p.id === id);
    if (index !== -1) {
      this.pantryItems[index] = { ...this.pantryItems[index], ...updates, updatedAt: Date.now() };
      this.save();
      return this.pantryItems[index];
    }
    return undefined;
  }

  deletePantryItem(id: string): boolean {
    const index = this.pantryItems.findIndex(p => p.id === id);
    if (index !== -1) {
      this.pantryItems.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  // Template methods
  createTemplate(name: string, items: any[]): ListTemplate {
    const template: ListTemplate = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      items,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.templates.push(template);
    this.save();
    return template;
  }

  getTemplates(): ListTemplate[] {
    return [...this.templates];
  }

  deleteTemplate(id: string): boolean {
    const index = this.templates.findIndex(t => t.id === id);
    if (index !== -1) {
      this.templates.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  applyTemplate(templateId: string, listId: string): boolean {
    const template = this.templates.find(t => t.id === templateId);
    if (!template) return false;

    template.items.forEach(item => {
      this.createItem(
        listId,
        item.name,
        item.quantity,
        item.unit,
        item.note || '',
        false,
        false,
        item.aisle,
        item.tags
      );
    });

    return true;
  }

  // Barcode methods
  saveBarcodeItem(barcode: string, name: string, unit: string, quantity: number): BarcodeItem {
    const existing = this.barcodeItems.find(b => b.barcode === barcode);
    if (existing) {
      existing.name = name;
      existing.unit = unit;
      existing.quantity = quantity;
      existing.lastScanned = Date.now();
      this.save();
      return existing;
    }

    const barcodeItem: BarcodeItem = {
      barcode,
      name,
      unit,
      quantity,
      lastScanned: Date.now(),
    };
    this.barcodeItems.push(barcodeItem);
    this.save();
    return barcodeItem;
  }

  getBarcodeItem(barcode: string): BarcodeItem | undefined {
    return this.barcodeItems.find(b => b.barcode === barcode);
  }

  // Reminder methods
  createReminder(reminder: Omit<Reminder, 'id' | 'createdAt'>): Reminder {
    const newReminder: Reminder = {
      ...reminder,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };
    this.reminders.push(newReminder);
    this.save();
    return newReminder;
  }

  getReminders(): Reminder[] {
    return [...this.reminders];
  }

  deleteReminder(id: string): boolean {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index !== -1) {
      this.reminders.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  // Settings methods
  getSettings(): AppSettings {
    return { ...this.settings };
  }

  updateSettings(updates: Partial<AppSettings>): AppSettings {
    this.settings = { ...this.settings, ...updates };
    this.save();
    return this.settings;
  }

  // Export/Import methods
  async exportData(): Promise<string> {
    const data = {
      stores: this.stores,
      lists: this.lists,
      items: this.items,
      favorites: this.favorites,
      pantryItems: this.pantryItems,
      templates: this.templates,
      exportedAt: Date.now(),
      version: 1,
    };
    return JSON.stringify(data, null, 2);
  }

  async importData(jsonData: string): Promise<boolean> {
    try {
      const data = JSON.parse(jsonData);
      this.stores = data.stores || this.stores;
      this.lists = data.lists || this.lists;
      this.items = data.items || this.items;
      this.favorites = data.favorites || this.favorites;
      this.pantryItems = data.pantryItems || this.pantryItems;
      this.templates = data.templates || this.templates;
      await this.save();
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

}

export const storage = new StorageManager();
