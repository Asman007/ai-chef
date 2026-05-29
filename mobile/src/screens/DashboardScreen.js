import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../theme';
import GlassCard from '../components/GlassCard';
import { ScanEye, Refrigerator, Utensils, ArrowRight, Activity } from 'lucide-react-native';

export default function DashboardScreen({ navigation, route, inventory: propInventory = [], userProfile: propUserProfile = null, scanHistory: propScanHistory = [] }) {
  const inventory = route.params?.inventory !== undefined ? route.params.inventory : propInventory;
  const userProfile = route.params?.userProfile !== undefined ? route.params.userProfile : propUserProfile;
  const scanHistory = route.params?.scanHistory !== undefined ? route.params.scanHistory : propScanHistory;

  const totalItems = inventory.reduce((sum, item) => sum + item.qty, 0);
  const totalCategories = new Set(inventory.map((i) => i.category)).size;

  const firstLetter = userProfile?.name ? userProfile.name.trim().charAt(0).toUpperCase() : 'C';

  const getGreeting = () => {
    const hrs = new Date().getHours();
    const chefName = userProfile?.name || 'Chef';
    if (hrs < 12) return `Good morning, ${chefName}! ☀️`;
    if (hrs < 18) return `Good afternoon, ${chefName}! 🌤️`;
    return `Good evening, ${chefName}! 🌙`;
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header Title & User Avatar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.logoIcon}>🍳</Text>
            <View>
              <Text style={styles.title}>Smart <Text style={styles.accent}>Fridj</Text></Text>
              <Text style={styles.subtitle}>{getGreeting()}</Text>
            </View>
          </View>
          
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.8}>
            <View style={styles.headerAvatar}>
              {userProfile?.avatarUri ? (
                <Image source={{ uri: userProfile.avatarUri }} style={styles.headerAvatarImage} />
              ) : (
                <Text style={styles.headerAvatarText}>{firstLetter}</Text>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Mockup Element A: Refrigerator Status Card (Sage Green) */}
        <GlassCard style={styles.statusBannerCard}>
          <View style={styles.statusBannerContent}>
            <View style={styles.statusTextCol}>
              <Text style={styles.statusLabelSmall}>FRIDGE STATUS</Text>
              <Text style={styles.statusValueBig}>Excellent</Text>
              <Text style={styles.statusLabelSmall}>Temperature: 4°C</Text>
            </View>
            <View style={styles.statusVisualCol}>
              <Text style={styles.statusFridgeEmoji}>🏢</Text>
            </View>
          </View>
        </GlassCard>

        {/* Stats Grid */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Refrigerator size={20} color={COLORS.accentBlue} />
            <Text style={styles.statLabel}>Total Food</Text>
            <Text style={styles.statValue}>{totalItems}</Text>
          </View>
          <View style={styles.statCard}>
            <Activity size={20} color={COLORS.accentPurple} />
            <Text style={styles.statLabel}>Categories</Text>
            <Text style={styles.statValue}>{totalCategories}</Text>
          </View>
        </View>

        {/* Mockup Element B: Expiring Prompt (Warm Orange) */}
        <View style={styles.expiringCard}>
          <View style={styles.expiringHeader}>
            <Text style={styles.expiringEmoji}>⚠️</Text>
            <Text style={styles.expiringTextMain}>
              Your milk and spinach are about to expire. Want a recipe?
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.expiringBtn}
            onPress={() => navigation.navigate('Recipes')}
          >
            <Text style={styles.expiringBtnText}>Yes, show me recipes 🍝</Text>
          </TouchableOpacity>
        </View>

        {/* Vision Scan Arena Prompt */}
        <GlassCard style={styles.promoCard}>
          <View style={styles.promoContent}>
            <View style={styles.promoTextContainer}>
              <Text style={styles.promoTitle}>Grocery Vision Scanner</Text>
              <Text style={styles.promoDesc}>Snap or upload photos of your fridge to auto-detect ingredients instantly using Gemini AI.</Text>
            </View>
            <TouchableOpacity 
              style={styles.scanBtn}
              onPress={() => navigation.navigate('Scan')}
            >
              <ScanEye size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* Navigation Shortcuts */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.actionRow}
          onPress={() => navigation.navigate('Fridge')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.blueGlow }]}>
              <Refrigerator size={18} color={COLORS.accentBlue} />
            </View>
            <Text style={styles.actionText}>Manage Fridge Inventory</Text>
          </View>
          <ArrowRight size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionRow}
          onPress={() => navigation.navigate('Recipes')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.emeraldGlow }]}>
              <Utensils size={18} color={COLORS.accentEmerald} />
            </View>
            <Text style={styles.actionText}>AI Chef Recipe Suggestions</Text>
          </View>
          <ArrowRight size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>

        {/* Upload Scan History Deck */}
        <Text style={styles.sectionHeader}>⏳ Upload & Scan History</Text>
        <GlassCard style={styles.historyCard}>
          {scanHistory && scanHistory.length > 0 ? (
            scanHistory.map((entry) => (
              <View key={entry.id} style={styles.historyRow}>
                <View style={styles.historyLeft}>
                  {entry.imageUri ? (
                    <Image source={{ uri: entry.imageUri }} style={styles.historyThumb} />
                  ) : (
                    <View style={styles.historyPlaceholderThumb}>
                      <Text style={{ fontSize: 16 }}>📷</Text>
                    </View>
                  )}
                  <View style={styles.historyDetails}>
                    <Text style={styles.historyTitle}>{entry.filename}</Text>
                    <Text style={styles.historyDate}>{entry.timestamp}</Text>
                    <Text style={styles.historyItems} numberOfLines={1}>
                      🔍 Found: {entry.items}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyHistory}>No scan history yet.</Text>
          )}
        </GlassCard>
        
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 30,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(78, 142, 95, 0.1)',
    borderColor: COLORS.accentEmerald,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerAvatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  headerAvatarText: {
    color: COLORS.accentEmerald,
    fontWeight: '800',
    fontSize: 15,
  },
  logoIcon: {
    fontSize: 34,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: '800',
  },
  accent: {
    color: COLORS.accentEmerald,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  promoCard: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accentEmerald,
    padding: 16,
    marginBottom: 24,
  },
  promoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  promoTextContainer: {
    flex: 1,
  },
  promoTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  promoDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  scanBtn: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  statusBannerCard: {
    backgroundColor: COLORS.emeraldGlow,
    borderColor: COLORS.emeraldGlowBorder,
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  statusBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTextCol: {
    gap: 4,
  },
  statusVisualCol: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusLabelSmall: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  statusValueBig: {
    color: COLORS.accentEmerald,
    fontSize: 24,
    fontWeight: '800',
    marginVertical: 4,
  },
  statusFridgeEmoji: {
    fontSize: 48,
  },
  expiringCard: {
    backgroundColor: COLORS.amberGlow,
    borderColor: COLORS.amberGlowBorder,
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    marginBottom: 24,
  },
  expiringHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  expiringEmoji: {
    fontSize: 22,
  },
  expiringTextMain: {
    color: '#8f5c2d',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    lineHeight: 18,
  },
  expiringBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  expiringBtnText: {
    color: '#8f5c2d',
    fontSize: 12,
    fontWeight: '800',
  },
  historyCard: {
    padding: 16,
    marginBottom: 30,
  },
  historyRow: {
    flexDirection: 'row',
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  historyThumb: {
    width: 46,
    height: 46,
    borderRadius: 8,
  },
  historyPlaceholderThumb: {
    width: 46,
    height: 46,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyDetails: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  historyDate: {
    color: COLORS.accentEmerald,
    fontSize: 10,
    fontWeight: '600',
  },
  historyItems: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  emptyHistory: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 12,
  },
});
