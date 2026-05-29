import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../theme';
import { getItemEmoji } from '../utils/emojis';
import { Minus, Plus, Trash2 } from 'lucide-react-native';

export default function InventoryItem({ item, onIncrement, onDecrement, onDelete }) {
  const emoji = getItemEmoji(item.name);
  
  const getFreshness = () => {
    if (!item.added_on) return { color: COLORS.accentEmerald, label: 'Fresh' };
    
    try {
      const addedDate = new Date(item.added_on);
      const today = new Date();
      const timeDiff = Math.abs(today - addedDate);
      const diffDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 3) return { color: COLORS.accentEmerald, label: 'Fresh' };
      if (diffDays <= 6) return { color: COLORS.accentAmber, label: 'Expiring' };
      return { color: COLORS.accentRose, label: 'Critical' };
    } catch (e) {
      return { color: COLORS.accentEmerald, label: 'Fresh' };
    }
  };

  const freshness = getFreshness();

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      
      <View style={styles.details}>
        <Text style={styles.name}>{item.name.charAt(0).toUpperCase() + item.name.slice(1)}</Text>
        
        <View style={styles.metaRow}>
          <Text style={styles.category}>{item.category.charAt(0).toUpperCase() + item.category.slice(1)}</Text>
          <View style={styles.dotDivider} />
          <View style={styles.freshnessBadge}>
            <View style={[styles.freshnessDot, { backgroundColor: freshness.color }]} />
            <Text style={[styles.freshnessText, { color: freshness.color }]}>{freshness.label}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.controls}>
        <TouchableOpacity style={styles.qtyBtn} onPress={onDecrement}>
          <Minus size={14} color={COLORS.textPrimary} />
        </TouchableOpacity>
        
        <Text style={styles.qty}>{item.qty}</Text>
        
        <TouchableOpacity style={styles.qtyBtn} onPress={onIncrement}>
          <Plus size={14} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
        <Trash2 size={16} color={COLORS.accentRose} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
    ...SHADOWS.premium,
  },
  emoji: {
    fontSize: 22,
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  category: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  dotDivider: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.textMuted,
    marginHorizontal: 6,
  },
  freshnessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freshnessDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  freshnessText: {
    fontSize: 11,
    fontWeight: '700',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 3,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qty: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 14,
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  deleteBtn: {
    padding: 6,
  },
});
