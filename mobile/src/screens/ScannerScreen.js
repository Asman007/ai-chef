import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Alert, Animated } from 'react-native';
import { COLORS } from '../theme';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, Check, X, RefreshCw, Plus } from 'lucide-react-native';
import { getSimulatedScan, runGeminiScan } from '../utils/gemini';
import GlassCard from '../components/GlassCard';

export default function ScannerScreen({ navigation, route, onImportItems: propOnImportItems, geminiApiKey: propGeminiApiKey, showToast: propShowToast }) {
  const onImportItems = route.params?.onImportItems !== undefined ? route.params.onImportItems : propOnImportItems;
  const geminiApiKey = route.params?.geminiApiKey !== undefined ? route.params.geminiApiKey : propGeminiApiKey;
  const showToast = route.params?.showToast !== undefined ? route.params.showToast : propShowToast;

  const [imageUri, setImageUri] = useState(null);
  const [base64Data, setBase64Data] = useState(null);
  const [scanning, setScanning] = useState(false);
  
  // Laser Sweep Animated Value
  const sweepAnim = useRef(new Animated.Value(0)).current;
  const [scannedItems, setScannedItems] = useState(null);
  const [customDate, setCustomDate] = useState('');
  const [addScanItemName, setAddScanItemName] = useState('');

  const handleAddScanItem = () => {
    const trimmed = addScanItemName.trim();
    if (!trimmed) return;
    
    const newItem = {
      name: trimmed,
      category: 'other',
      qty: 1,
      selected: true,
      x: Math.floor(Math.random() * 60) + 10,
      y: Math.floor(Math.random() * 60) + 10,
      w: 20,
      h: 20
    };
    
    setScannedItems(prev => [...(prev || []), newItem]);
    setAddScanItemName('');
  };

  useEffect(() => {
    const today = new Date();
    const formatted = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setCustomDate(formatted);
  }, []);

  // Sweep animation looping during scan
  const startLaserSweep = () => {
    sweepAnim.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(sweepAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(sweepAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        })
      ])
    ).start();
  };

  const stopLaserSweep = () => {
    sweepAnim.stopAnimation();
  };

  const requestPermissions = async () => {
    const cameraRes = await ImagePicker.requestCameraPermissionsAsync();
    const libraryRes = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return cameraRes.granted && libraryRes.granted;
  };

  const pickImage = async (useCamera = false) => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Please grant camera and gallery permissions to continue.');
      return;
    }

    let result;
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
      base64: true,
    };

    if (useCamera) {
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setBase64Data(result.assets[0].base64);
      setScannedItems(null);
    }
  };

  const handleScan = async () => {
    if (!imageUri) return;
    setScanning(true);
    startLaserSweep();

    try {
      let items = [];
      if (geminiApiKey) {
        // Run Real Gemini API Vision recognition
        items = await runGeminiScan(base64Data, geminiApiKey);
      } else {
        // Run simulated recognition
        await new Promise((resolve) => setTimeout(resolve, 2000));
        items = getSimulatedScan(imageUri);
      }

      // Format for list verification
      setScannedItems(items.map((it) => ({
        ...it,
        qty: 1,
        selected: true,
      })));
    } catch (err) {
      Alert.alert('Scan Error', 'Gemini scan failed, falling back to simulated OCR scan.');
      const items = getSimulatedScan(imageUri);
      setScannedItems(items.map((it) => ({
        ...it,
        qty: 1,
        selected: true,
      })));
    } finally {
      setScanning(false);
      stopLaserSweep();
    }
  };

  const handleItemToggle = (idx) => {
    setScannedItems(prev => prev.map((item, i) => i === idx ? { ...item, selected: !item.selected } : item));
  };

  const handleQtyChange = (idx, change) => {
    setScannedItems(prev => prev.map((item, i) => {
      if (i === idx) {
        const nextQty = item.qty + change;
        return { ...item, qty: nextQty < 1 ? 1 : nextQty };
      }
      return item;
    }));
  };

  const handleImport = () => {
    if (!scannedItems) return;
    const finalItems = scannedItems.filter(i => i.selected).map(i => ({
      name: i.name.toLowerCase(),
      qty: i.qty,
      category: i.category,
      added_on: customDate,
    }));

    if (onImportItems) {
      onImportItems(finalItems, imageUri);
      if (showToast) {
        showToast(`Successfully added ${finalItems.length} items to Fridge!`, 'success');
      } else {
        Alert.alert('Import Success', `Successfully added ${finalItems.length} items to Fridge!`);
      }
      // Reset scanner
      setImageUri(null);
      setBase64Data(null);
      setScannedItems(null);
      navigation.navigate('Fridge');
    }
  };

  const translateY = sweepAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240], // Match scanner preview height
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollPadding}>
      <Text style={styles.title}>📸 Vision Grocery Scanner</Text>
      <Text style={styles.desc}>Snap a photo of your fridge ingredients to automatically identify and log food categories.</Text>

      {/* Image Preview / Picker Box */}
      {!imageUri ? (
        <View style={styles.pickerBox}>
          <Text style={styles.pickerIcon}>📸</Text>
          <Text style={styles.pickerTitle}>No Photo Selected</Text>
          <Text style={styles.pickerDesc}>Choose an input option below to upload groceries</Text>
          
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.pickBtn} onPress={() => pickImage(true)}>
              <Camera size={16} color="#fff" />
              <Text style={styles.btnLabel}>Camera</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.pickBtn, styles.galleryBtn]} onPress={() => pickImage(false)}>
              <ImageIcon size={16} color="#fff" />
              <Text style={styles.btnLabel}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.scanContainer}>
          <View style={styles.previewFrame}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
            
            {/* Animated Laser Sweep */}
            {scanning && (
              <Animated.View style={[styles.laser, { transform: [{ translateY }] }]} />
            )}

            {/* Bounding Boxes */}
            {!scanning && scannedItems && scannedItems.map((item, idx) => (
              <View 
                key={idx} 
                style={[
                  styles.boundingBox, 
                  { 
                    left: `${item.x}%`, 
                    top: `${item.y}%`, 
                    width: `${item.w}%`, 
                    height: `${item.h}%`,
                    borderColor: item.selected ? COLORS.accentEmerald : COLORS.accentRose,
                  }
                ]}
              >
                <Text style={styles.boxLabel}>{item.name}</Text>
              </View>
            ))}
          </View>

          {/* Action buttons under photo preview */}
          {!scanning && !scannedItems && (
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => setImageUri(null)}>
                <X size={16} color={COLORS.textPrimary} />
                <Text style={styles.btnText}>Clear</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.primaryBtn} onPress={handleScan}>
                <RefreshCw size={16} color="#fff" />
                <Text style={styles.primaryBtnText}>Scan Image</Text>
              </TouchableOpacity>
            </View>
          )}

          {scanning && (
            <View style={styles.scanningPrompt}>
              <ActivityIndicator color={COLORS.accentEmerald} size="small" />
              <Text style={styles.scanningText}>Analyzing items via Gemini Visual Engine...</Text>
            </View>
          )}
        </View>
      )}

      {/* Scanned Items Confirmation Deck */}
      {!scanning && scannedItems && (
        <GlassCard style={styles.checklistCard}>
          <Text style={styles.checklistTitle}>🔍 Review Scanned Ingredients</Text>
          <Text style={styles.checklistSubtitle}>Confirm details, adjust quantities or categories before importing.</Text>
          
          <View style={styles.dateInputContainer}>
            <Text style={styles.dateLabel}>📅 Import Date</Text>
            <TextInput 
              style={styles.dateInput} 
              value={customDate}
              onChangeText={setCustomDate}
            />
          </View>

          {scannedItems.map((item, idx) => (
            <View key={idx} style={[styles.checkRow, !item.selected && styles.checkRowDisabled]}>
              <TouchableOpacity style={styles.checkBox} onPress={() => handleItemToggle(idx)}>
                {item.selected && <Check size={14} color={COLORS.accentEmerald} />}
              </TouchableOpacity>
              
              <TextInput
                style={styles.checkNameInput}
                value={item.name}
                onChangeText={(newVal) => {
                  setScannedItems(prev => prev.map((it, i) => i === idx ? { ...it, name: newVal } : it));
                }}
                editable={item.selected}
              />
              
              {item.selected && (
                <View style={styles.qtyContainer}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(idx, -1)}>
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.qty}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(idx, 1)}>
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          {/* Add missed item manually */}
          <View style={styles.addScanItemRow}>
            <TextInput 
              style={styles.addScanInput}
              placeholder="Add missed item..."
              placeholderTextColor={COLORS.textMuted}
              value={addScanItemName}
              onChangeText={setAddScanItemName}
            />
            <TouchableOpacity style={styles.addScanBtn} onPress={handleAddScanItem}>
              <Plus size={14} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.importBtnRow}>
            <TouchableOpacity style={styles.cancelBatchBtn} onPress={() => setScannedItems(null)}>
              <Text style={styles.cancelBatchBtnText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBatchBtn} onPress={handleImport}>
              <Text style={styles.confirmBatchBtnText}>📥 Import to Fridge</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollPadding: {
    padding: 20,
    paddingBottom: 50,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 10,
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 24,
  },
  pickerBox: {
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  pickerIcon: {
    fontSize: 40,
    marginBottom: 16,
  },
  pickerTitle: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  pickerDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  galleryBtn: {
    backgroundColor: COLORS.accentBlue,
  },
  btnLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  scanContainer: {
    marginBottom: 24,
  },
  previewFrame: {
    height: 240,
    borderRadius: 20,
    overflow: 'hidden',
    borderColor: COLORS.border,
    borderWidth: 1,
    position: 'relative',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  laser: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.accentEmerald,
    shadowColor: COLORS.accentEmerald,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  boundingBox: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 6,
    justifyContent: 'flex-start',
  },
  boxLabel: {
    backgroundColor: 'rgba(8, 11, 17, 0.85)',
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
    paddingHorizontal: 4,
    paddingVertical: 1,
    alignSelf: 'flex-start',
    borderRadius: 3,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderColor: COLORS.borderGlow,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  btnText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 10,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  scanningPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 16,
    backgroundColor: COLORS.backgroundCard,
    padding: 12,
    borderRadius: 12,
  },
  scanningText: {
    color: COLORS.accentEmerald,
    fontSize: 12,
    fontWeight: '600',
  },
  checklistCard: {
    padding: 16,
  },
  checklistTitle: {
    color: COLORS.accentEmerald,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  checklistSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 16,
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  dateLabel: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  dateInput: {
    color: COLORS.accentEmerald,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  checkRowDisabled: {
    opacity: 0.4,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderColor: COLORS.borderGlow,
    borderWidth: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkNameInput: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 8,
    marginRight: 10,
  },
  addScanItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  addScanInput: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  addScanBtn: {
    width: 36,
    height: 36,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  qtyText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  importBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelBatchBtn: {
    borderColor: COLORS.borderGlow,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  cancelBatchBtnText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  confirmBatchBtn: {
    flex: 1,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBatchBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
});
