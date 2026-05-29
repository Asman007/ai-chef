import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { COLORS } from '../theme';
import InventoryItem from '../components/InventoryItem';
import GlassCard from '../components/GlassCard';
import { Plus } from 'lucide-react-native';

export default function InventoryScreen({ navigation, route, inventory: propInventory = [], setInventory: propSetInventory, showToast: propShowToast }) {
  const inventory = route.params?.inventory !== undefined ? route.params.inventory : propInventory;
  const setInventory = route.params?.setInventory !== undefined ? route.params.setInventory : propSetInventory;
  const showToast = route.params?.showToast !== undefined ? route.params.showToast : propShowToast;
  const [activeTab, setActiveTab] = useState('all');
  
  // Manual addition state
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemCat, setNewItemCat] = useState('produce');

  const categories = ['all', 'produce', 'protein', 'dairy', 'pantry', 'other'];

  const filteredData = activeTab === 'all' 
    ? inventory 
    : inventory.filter(item => item.category === activeTab);

  const handleIncrement = (name) => {
    setInventory(prev => prev.map(item => item.name === name ? { ...item, qty: item.qty + 1 } : item));
  };

  const handleDecrement = (name) => {
    setInventory(prev => {
      return prev.map(item => {
        if (item.name === name) {
          const nextQty = item.qty - 1;
          return nextQty <= 0 ? null : { ...item, qty: nextQty };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const handleDelete = (name) => {
    Alert.alert(
      'Delete Ingredient',
      `Are you sure you want to remove ${name} from your Fridge?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            setInventory(prev => prev.filter(item => item.name !== name));
          }
        }
      ]
    );
  };

  const handleManualAdd = () => {
    const trimmedName = newItemName.trim().toLowerCase();
    if (!trimmedName) {
      if (showToast) {
        showToast('Please specify an ingredient name.', 'error');
      } else {
        Alert.alert('Validation Error', 'Please specify an ingredient name.');
      }
      return;
    }

    const qty = parseInt(newItemQty) || 1;

    setInventory(prev => {
      const existing = prev.find(i => i.name === trimmedName);
      if (existing) {
        return prev.map(i => i.name === trimmedName ? { ...i, qty: i.qty + qty } : i);
      } else {
        const today = new Date();
        const addedDate = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        return [...prev, { name: trimmedName, qty, category: newItemCat, added_on: addedDate }];
      }
    });

    setNewItemName('');
    setNewItemQty('1');
    if (showToast) {
      showToast(`Added ${trimmedName} to your Fridge!`, 'success');
    } else {
      Alert.alert('Added Successfully', `Added ${trimmedName} to your Fridge!`);
    }
  };

  const handleClearFridge = () => {
    Alert.alert(
      'Clear Fridge',
      'Remove ALL ingredients from your fridge inventory?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive',
          onPress: () => {
            setInventory([]);
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🥦 Fridge Inventory</Text>
        <TouchableOpacity style={styles.clearBtn} onPress={handleClearFridge}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs Scroller */}
      <View style={styles.tabsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.tab, activeTab === cat && styles.activeTab]}
              onPress={() => setActiveTab(cat)}
            >
              <Text style={[styles.tabLabel, activeTab === cat && styles.activeTabLabel]}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Inventory List */}
      <FlatList 
        data={filteredData}
        keyExtractor={(item) => item.name}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <InventoryItem 
            item={item}
            onIncrement={() => handleIncrement(item.name)}
            onDecrement={() => handleDecrement(item.name)}
            onDelete={() => handleDelete(item.name)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🥬</Text>
            <Text style={styles.emptyTitle}>Fridge is Empty</Text>
            <Text style={styles.emptyDesc}>Use the manual addition form below or run a visual scanner check to get started.</Text>
          </View>
        }
      />

      {/* Manual Ingredient Addition Drawer */}
      <GlassCard style={styles.formCard}>
        <Text style={styles.formTitle}>➕ Add Ingredient Manually</Text>
        
        <View style={styles.formInputs}>
          <TextInput 
            style={[styles.input, { flex: 2 }]} 
            placeholder="Ingredient (e.g. Avocado)"
            placeholderTextColor={COLORS.textMuted}
            value={newItemName}
            onChangeText={setNewItemName}
          />
          <TextInput 
            style={[styles.input, { flex: 0.6, textAlign: 'center' }]} 
            placeholder="Qty"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="number-pad"
            value={newItemQty}
            onChangeText={setNewItemQty}
          />
        </View>

        <View style={styles.catSelectorRow}>
          {['produce', 'protein', 'dairy', 'pantry', 'other'].map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.catChip, newItemCat === cat && styles.catChipActive]}
              onPress={() => setNewItemCat(cat)}
            >
              <Text style={[styles.catChipText, newItemCat === cat && styles.catChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleManualAdd}>
          <Plus size={16} color="#fff" />
          <Text style={styles.addBtnText}>Add Ingredient</Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  clearBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.2)',
  },
  clearText: {
    color: COLORS.accentRose,
    fontSize: 12,
    fontWeight: '700',
  },
  tabsWrapper: {
    marginBottom: 10,
  },
  tabsContainer: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: COLORS.border,
    borderWidth: 1,
  },
  activeTab: {
    backgroundColor: COLORS.accentBlue,
    borderColor: COLORS.accentBlue,
  },
  tabLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  activeTabLabel: {
    color: '#fff',
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 220, // Leave room for form card
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 16,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 24,
    marginTop: 6,
  },
  formCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    marginHorizontal: 0,
    borderRadius: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: 'rgba(8, 11, 17, 0.95)',
    borderWidth: 0,
    borderTopWidth: 1,
    borderColor: COLORS.borderGlow,
    padding: 20,
    paddingBottom: 30,
  },
  formTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  formInputs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  catSelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: COLORS.border,
    borderWidth: 1,
  },
  catChipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: COLORS.accentBlue,
  },
  catChipText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: COLORS.accentBlue,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 12,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});
