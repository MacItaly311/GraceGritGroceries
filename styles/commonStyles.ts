
import { StyleSheet, ViewStyle, TextStyle } from 'react-native';

// Grace & Grit Groceries Color Palette
export const colors = {
  // Background colors
  background: '#f9f9f9',        // Light gray
  card: '#ffffff',              // White
  
  // Text colors
  text: '#212121',              // Dark gray
  textSecondary: '#757575',     // Medium gray
  
  // Store brand colors
  primary: '#c62026',           // Costco Red
  secondary: '#5cb85c',         // Sprouts Green
  accent: '#29abe2',            // Fry's Light Blue
  
  // Utility colors
  highlight: '#fff59d',         // Light yellow
  border: '#e0e0e0',            // Light border
  success: '#4caf50',           // Success green
  warning: '#ff9800',           // Warning orange
  error: '#f44336',             // Error red
  
  // Store specific colors
  costco: '#c62026',
  frys: '#29abe2',
  sprouts: '#5cb85c',
  wholeFoods: '#00674f',
  farmersMarket: '#ff9800',
};

// Dark mode colors
export const darkColors = {
  background: '#121212',
  card: '#1e1e1e',
  text: '#ffffff',
  textSecondary: '#b0b0b0',
  border: '#333333',
  primary: '#c62026',
  secondary: '#5cb85c',
  accent: '#29abe2',
  highlight: '#fff59d',
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
  costco: '#c62026',
  frys: '#29abe2',
  sprouts: '#5cb85c',
  wholeFoods: '#00674f',
  farmersMarket: '#ff9800',
};

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  textSecondary: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export const storeColors = {
  'Costco': colors.costco,
  'Fry\'s': colors.frys,
  'Sprouts': colors.sprouts,
  'Whole Foods': colors.wholeFoods,
  'Farmer\'s Market': colors.farmersMarket,
};
