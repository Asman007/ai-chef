import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TabNavigator from './src/navigation/TabNavigator';
import AuthScreen from './src/screens/AuthScreen';
import { COLORS } from './src/theme';

export default function App() {
  // Central Global State mimicking local storage and session states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [geminiApiKey, setGeminiApiKey] = useState('AQ.Ab8RN6I5bHL63wujfd7zB_W7GLRAzp6PXMBLDt4hsQsVJBqKuQ');
  const [userProfile, setUserProfile] = useState({
    name: 'Chef Gourmet',
    skill: 'Home Cook',
    diet: 'None'
  });
  const [scanHistory, setScanHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Load persisted states on startup
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const storedInventory = await AsyncStorage.getItem('smart_fridj_inventory');
        const storedApiKey = await AsyncStorage.getItem('smart_fridj_api_key');
        const storedProfile = await AsyncStorage.getItem('smart_fridj_profile');
        const storedHistory = await AsyncStorage.getItem('smart_fridj_scan_history');

        if (storedInventory) setInventory(JSON.parse(storedInventory));
        else {
          // Dynamic initial starter items
          setInventory([
            { name: 'tomato', qty: 3, category: 'produce', added_on: 'May 28, 2026' },
            { name: 'garlic', qty: 4, category: 'produce', added_on: 'May 28, 2026' },
            { name: 'pasta', qty: 1, category: 'pantry', added_on: 'May 28, 2026' }
          ]);
        }

        if (storedApiKey) setGeminiApiKey(storedApiKey);
        else setGeminiApiKey('AQ.Ab8RN6I5bHL63wujfd7zB_W7GLRAzp6PXMBLDt4hsQsVJBqKuQ');
        if (storedProfile) setUserProfile(JSON.parse(storedProfile));
        
        if (storedHistory) setScanHistory(JSON.parse(storedHistory));
        else {
          setScanHistory([
            { id: '1', timestamp: 'May 28, 11:20 PM', filename: 'preloaded_fridge.jpg', items: 'Tomato, Garlic, Pasta', imageUri: null }
          ]);
        }
      } catch (e) {
        console.warn("AsyncStorage loading error:", e);
      } finally {
        setLoading(false);
      }
    };

    loadPersistedData();
  }, []);

  // Sync state helpers
  const saveInventory = async (data) => {
    setInventory(data);
    await AsyncStorage.setItem('smart_fridj_inventory', JSON.stringify(data));
  };

  const saveApiKey = async (key) => {
    setGeminiApiKey(key);
    await AsyncStorage.setItem('smart_fridj_api_key', key);
  };

  const saveProfile = async (profile) => {
    setUserProfile(profile);
    await AsyncStorage.setItem('smart_fridj_profile', JSON.stringify(profile));
  };

  const saveScanHistory = async (history) => {
    setScanHistory(history);
    await AsyncStorage.setItem('smart_fridj_scan_history', JSON.stringify(history));
  };

  // Handle batch visual imports
  const handleImportItems = (newItems, imageUri = null) => {
    const updatedInventory = [...inventory];
    newItems.forEach((newItem) => {
      const existingIdx = updatedInventory.findIndex((item) => item.name === newItem.name);
      if (existingIdx !== -1) {
        updatedInventory[existingIdx].qty += newItem.qty;
        updatedInventory[existingIdx].added_on = newItem.added_on;
      } else {
        updatedInventory.push(newItem);
      }
    });
    saveInventory(updatedInventory);

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const detectedNames = newItems.map(i => i.name.charAt(0).toUpperCase() + i.name.slice(1)).join(', ');

    const newEntry = {
      id: String(Date.now()),
      timestamp: `${dateStr}, ${timeStr}`,
      filename: imageUri ? 'Visual Upload' : 'Manual Upload',
      items: detectedNames || 'No items found',
      imageUri
    };
    saveScanHistory([newEntry, ...scanHistory]);
  };

  const handleLoginSuccess = (name) => {
    if (name) {
      saveProfile({ ...userProfile, name });
    }
    setIsAuthenticated(true);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark-content" />
        {!isAuthenticated ? (
          <AuthScreen onLoginSuccess={handleLoginSuccess} />
        ) : (
          <View style={{ flex: 1 }}>
            <NavigationContainer>
              <TabNavigator 
                inventory={inventory}
                setInventory={saveInventory}
                geminiApiKey={geminiApiKey}
                setGeminiApiKey={saveApiKey}
                handleImportItems={handleImportItems}
                userProfile={userProfile}
                setUserProfile={saveProfile}
                scanHistory={scanHistory}
                showToast={showToast}
              />
            </NavigationContainer>

            {toast && (
              <View style={[styles.toastContainer, toast.type === 'success' ? styles.toastSuccess : styles.toastError]}>
                <Text style={styles.toastEmoji}>{toast.type === 'success' ? '✨' : '⚠️'}</Text>
                <Text style={styles.toastText}>{toast.message}</Text>
              </View>
            )}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  toastContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#ffffff',
    borderColor: 'rgba(78, 142, 95, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 9999,
    shadowColor: '#3c403d',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
  },
  toastSuccess: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accentEmerald,
  },
  toastError: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accentRose,
  },
  toastEmoji: {
    fontSize: 18,
  },
  toastText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
});
