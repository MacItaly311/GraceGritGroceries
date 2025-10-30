
export interface Store {
  id: string;
  name: string;
  color: string;
  aisleOrder: string[];
  createdAt: number;
  ownerId?: string;
  sharedWith?: SharedUser[];
}

export interface SharedUser {
  userId: string;
  email: string;
  name: string;
  role: 'owner' | 'member';
  invitedAt: number;
}

export interface ShoppingList {
  id: string;
  storeId: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  lastEditedBy?: string;
  isTemplate?: boolean;
  templateName?: string;
}

export interface Item {
  id: string;
  listId: string;
  name: string;
  quantity: number;
  unit: string;
  note: string;
  isChecked: boolean;
  isFavorite: boolean;
  aisle?: string;
  order: number;
  createdAt: number;
  updatedAt?: number;
  lastEditedBy?: string;
  price?: number;
  size?: string;
  lastPurchased?: number;
  tags?: string[];
  barcode?: string;
  priority?: 'low' | 'medium' | 'high';
  favoriteId?: string;
}

export interface Favorite {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  createdAt: number;
  barcode?: string;
  updatedAt?: number;
}

export interface PantryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  createdAt: number;
  updatedAt: number;
  barcode?: string;
  location?: string;
}

export interface ListTemplate {
  id: string;
  name: string;
  items: TemplateItem[];
  createdAt: number;
  updatedAt: number;
}

export interface TemplateItem {
  name: string;
  quantity: number;
  unit: string;
  note?: string;
  aisle?: string;
  tags?: string[];
}

export interface Reminder {
  id: string;
  title: string;
  message: string;
  scheduledFor: number;
  listId?: string;
  storeId?: string;
  type: 'time' | 'location';
  location?: {
    latitude: number;
    longitude: number;
    radius: number;
  };
  enabled: boolean;
  createdAt: number;
}

export interface UndoAction {
  type: 'delete_item' | 'delete_list' | 'clear_items';
  data: any;
  timestamp: number;
}

export interface BarcodeItem {
  barcode: string;
  name: string;
  unit: string;
  quantity: number;
  lastScanned: number;
}

export type SortOrder = 'aisle' | 'alphabetical' | 'custom' | 'priority';
export type FilterTag = 'organic' | 'gluten-free' | 'kid-friendly' | 'vegan' | 'dairy-free';

export interface AppSettings {
  hideChecked: boolean;
  darkMode: boolean;
  startInTripMode: boolean;
  defaultSortOrder: SortOrder;
  autoHideCheckedInTrip: boolean;
  hapticFeedback: boolean;
  soundFeedback: boolean;
  textSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
  keepScreenAwake: boolean;
  enableNotifications: boolean;
  enableLocationAlerts: boolean;
  userId?: string;
  userName?: string;
  userEmail?: string;
}

export interface SyncMetadata {
  lastSyncTime: number;
  deviceId: string;
  version: number;
}
