
// Utility functions for parsing and smart input

export interface ParsedItem {
  name: string;
  quantity: number;
  unit: string;
  note: string;
}

/**
 * Parse a single line of text into an item
 * Examples:
 * "2x bananas – ripe" -> { name: "bananas", quantity: 2, unit: "x", note: "ripe" }
 * "3 lbs chicken breast" -> { name: "chicken breast", quantity: 3, unit: "lbs", note: "" }
 * "milk" -> { name: "milk", quantity: 1, unit: "", note: "" }
 */
export function parseItemText(text: string): ParsedItem {
  const result: ParsedItem = {
    name: text.trim(),
    quantity: 1,
    unit: '',
    note: '',
  };

  if (!text.trim()) return result;

  // Split by note separator (–, -, :, or parentheses)
  const noteSeparators = /[–\-:]/;
  const noteMatch = text.match(/(.+?)\s*[–\-:]\s*(.+)/);
  if (noteMatch) {
    text = noteMatch[1].trim();
    result.note = noteMatch[2].trim();
  }

  // Check for parentheses note
  const parenMatch = text.match(/(.+?)\s*\((.+?)\)/);
  if (parenMatch) {
    text = parenMatch[1].trim();
    result.note = parenMatch[2].trim();
  }

  // Parse quantity and unit patterns
  // Pattern 1: "2x bananas" or "2 x bananas"
  const xPattern = /^(\d+\.?\d*)\s*x\s+(.+)/i;
  const xMatch = text.match(xPattern);
  if (xMatch) {
    result.quantity = parseFloat(xMatch[1]);
    result.unit = 'x';
    result.name = xMatch[2].trim();
    return result;
  }

  // Pattern 2: "3 lbs chicken" or "2.5 kg flour"
  const unitPattern = /^(\d+\.?\d*)\s+(lbs?|oz|kg|g|ml|l|gal|qt|pt|cup|tbsp|tsp|dozen|pack|bag|box|can|bottle|jar|each|bunch|head|lb)\s+(.+)/i;
  const unitMatch = text.match(unitPattern);
  if (unitMatch) {
    result.quantity = parseFloat(unitMatch[1]);
    result.unit = unitMatch[2].toLowerCase();
    result.name = unitMatch[3].trim();
    return result;
  }

  // Pattern 3: "2 bananas" (number followed by item name)
  const simplePattern = /^(\d+\.?\d*)\s+(.+)/;
  const simpleMatch = text.match(simplePattern);
  if (simpleMatch) {
    result.quantity = parseFloat(simpleMatch[1]);
    result.name = simpleMatch[2].trim();
    return result;
  }

  // No pattern matched, return as-is
  result.name = text.trim();
  return result;
}

/**
 * Parse multiple lines of text into items
 */
export function parseMultilineText(text: string): ParsedItem[] {
  const lines = text.split('\n').filter(line => line.trim());
  return lines.map(line => parseItemText(line));
}

/**
 * Suggest items based on pantry low-stock and recent purchases
 */
export function generateSuggestions(
  pantryItems: any[],
  recentItems: any[],
  favorites: any[]
): string[] {
  const suggestions: string[] = [];

  // Add low-stock pantry items
  const lowStock = pantryItems.filter(item => item.quantity <= item.lowStockThreshold);
  lowStock.forEach(item => {
    suggestions.push(`${item.name} (low in pantry)`);
  });

  // Add frequently purchased items not bought recently
  const recentNames = new Set(recentItems.map(item => item.name.toLowerCase()));
  favorites.forEach(fav => {
    if (!recentNames.has(fav.name.toLowerCase())) {
      suggestions.push(`${fav.name} (favorite)`);
    }
  });

  return suggestions.slice(0, 10); // Limit to 10 suggestions
}

/**
 * Sort items by various criteria
 */
export function sortItems(items: any[], sortBy: string, aisleOrder?: string[]): any[] {
  const sorted = [...items];

  switch (sortBy) {
    case 'aisle':
      if (aisleOrder) {
        sorted.sort((a, b) => {
          const aIndex = a.aisle ? aisleOrder.indexOf(a.aisle) : 999;
          const bIndex = b.aisle ? aisleOrder.indexOf(b.aisle) : 999;
          return aIndex - bIndex;
        });
      }
      break;
    case 'alphabetical':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'priority':
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      sorted.sort((a, b) => {
        const aPriority = priorityOrder[a.priority || 'medium'];
        const bPriority = priorityOrder[b.priority || 'medium'];
        return aPriority - bPriority;
      });
      break;
    case 'custom':
    default:
      sorted.sort((a, b) => a.order - b.order);
      break;
  }

  return sorted;
}

/**
 * Filter items by tags
 */
export function filterItemsByTags(items: any[], tags: string[]): any[] {
  if (tags.length === 0) return items;
  
  return items.filter(item => {
    if (!item.tags || item.tags.length === 0) return false;
    return tags.some(tag => item.tags.includes(tag));
  });
}

/**
 * Export list to CSV format
 */
export function exportToCSV(list: any, items: any[], store: any): string {
  const headers = ['Store', 'List', 'Item', 'Quantity', 'Unit', 'Note', 'Aisle', 'Tags', 'Price', 'Checked'];
  const rows = items.map(item => [
    store.name,
    list.name,
    item.name,
    item.quantity,
    item.unit,
    item.note || '',
    item.aisle || '',
    (item.tags || []).join(';'),
    item.price || '',
    item.isChecked ? 'Yes' : 'No',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Export list to plain text format
 */
export function exportToText(list: any, items: any[], store: any): string {
  const lines = [
    `${store.name} - ${list.name}`,
    `Generated: ${new Date().toLocaleDateString()}`,
    '',
    'Items:',
    ...items.map(item => {
      let line = `${item.isChecked ? '✓' : '☐'} ${item.quantity} ${item.unit} ${item.name}`;
      if (item.note) line += ` (${item.note})`;
      if (item.aisle) line += ` [${item.aisle}]`;
      return line;
    }),
    '',
    `Total: ${items.length} items`,
    `Completed: ${items.filter(i => i.isChecked).length}`,
  ];

  return lines.join('\n');
}

/**
 * Import items from CSV
 */
export function importFromCSV(csvText: string): any[] {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim().toLowerCase());
  const items = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
    const item: any = {};

    headers.forEach((header, index) => {
      const value = values[index];
      switch (header) {
        case 'item':
        case 'name':
          item.name = value;
          break;
        case 'quantity':
        case 'qty':
          item.quantity = parseFloat(value) || 1;
          break;
        case 'unit':
          item.unit = value;
          break;
        case 'note':
        case 'notes':
          item.note = value;
          break;
        case 'aisle':
          item.aisle = value;
          break;
        case 'tags':
          item.tags = value ? value.split(';') : [];
          break;
        case 'price':
          item.price = parseFloat(value) || undefined;
          break;
      }
    });

    if (item.name) {
      items.push(item);
    }
  }

  return items;
}
