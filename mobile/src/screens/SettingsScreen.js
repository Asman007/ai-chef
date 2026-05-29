import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../theme';
import GlassCard from '../components/GlassCard';
import { Key, ShieldCheck, ShieldAlert, RotateCcw } from 'lucide-react-native';

export default function SettingsScreen({ navigation, route, geminiApiKey: propGeminiApiKey, setGeminiApiKey: propSetGeminiApiKey }) {
  const geminiApiKey = route.params?.geminiApiKey !== undefined ? route.params.geminiApiKey : propGeminiApiKey;
  const setGeminiApiKey = route.params?.setGeminiApiKey !== undefined ? route.params.setGeminiApiKey : propSetGeminiApiKey;
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey || '');

  // Synchronize key input state if global setting updates
  React.useEffect(() => {
    setApiKeyInput(geminiApiKey || '');
  }, [geminiApiKey]);

  const handleSave = () => {
    const trimmed = apiKeyInput.trim();
    if (setGeminiApiKey) {
      setGeminiApiKey(trimmed);
      Alert.alert('Settings Saved', trimmed ? '✓ Gemini API Key successfully saved!' : 'Custom API Key cleared. Now running under Smart Simulation Engine.');
    }
  };

  const handleClear = () => {
    setApiKeyInput('');
    if (setGeminiApiKey) {
      setGeminiApiKey('');
      Alert.alert('Key Cleared', 'Custom API Key has been removed.');
    }
  };

  const isLive = !!geminiApiKey;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚙️ AI Engine Settings</Text>
      <Text style={styles.desc}>Configure your visual OCR scanner and custom AI Chef synthesis models.</Text>

      <GlassCard style={styles.card}>
        <View style={styles.statusRow}>
          <View style={[styles.indicator, { backgroundColor: isLive ? COLORS.accentEmerald : COLORS.accentAmber }]} />
          <Text style={styles.statusText}>
            {isLive ? 'Gemini Visual AI Active' : 'Smart Simulation Engine'}
          </Text>
        </View>

        <Text style={styles.info}>
          Provide your personal Gemini Developer Key to unleash real image recognition and customized AI recipe synthesis directly on your device.
        </Text>

        <View style={styles.inputContainer}>
          <Key size={16} color={COLORS.textMuted} style={styles.inputIcon} />
          <TextInput 
            style={styles.input}
            placeholder="AIzaSy..."
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry={true}
            value={apiKeyInput}
            onChangeText={setApiKeyInput}
          />
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <RotateCcw size={14} color={COLORS.accentRose} />
            <Text style={styles.clearText}>Reset</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>Save Key</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      <View style={styles.securityBox}>
        <ShieldCheck size={18} color={COLORS.accentEmerald} />
        <Text style={styles.securityText}>
          Your key is saved locally on your device storage and is sent securely directly to Google Gemini servers.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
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
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 18,
  },
  card: {
    padding: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  info: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    paddingVertical: 12,
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderColor: 'rgba(244, 63, 94, 0.2)',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  clearText: {
    color: COLORS.accentRose,
    fontWeight: '700',
    fontSize: 13,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.03)',
    borderColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  securityText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 15,
  },
});
