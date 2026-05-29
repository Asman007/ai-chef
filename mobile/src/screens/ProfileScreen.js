import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, Image } from 'react-native';
import { COLORS } from '../theme';
import GlassCard from '../components/GlassCard';
import { User, Award, ShieldCheck, Dumbbell, Sparkles, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen({ navigation, route, userProfile: propUserProfile, setUserProfile: propSetUserProfile, showToast: propShowToast }) {
  const userProfile = route.params?.userProfile !== undefined ? route.params.userProfile : propUserProfile;
  const setUserProfile = route.params?.setUserProfile !== undefined ? route.params.setUserProfile : propSetUserProfile;
  const showToast = route.params?.showToast !== undefined ? route.params.showToast : propShowToast;

  const [name, setName] = useState(userProfile?.name || 'Chef Gourmet');
  const [skill, setSkill] = useState(userProfile?.skill || 'Home Cook');
  const [diet, setDiet] = useState(userProfile?.diet || 'None');
  const [avatarUri, setAvatarUri] = useState(userProfile?.avatarUri || null);

  // Synchronize form values with dynamic prop changes
  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || 'Chef Gourmet');
      setSkill(userProfile.skill || 'Home Cook');
      setDiet(userProfile.diet || 'None');
      setAvatarUri(userProfile.avatarUri || null);
    }
  }, [userProfile]);

  const skills = ['Beginner', 'Home Cook', 'Master Chef'];
  const diets = ['None', 'Vegan', 'Keto', 'Gluten-Free', 'Vegetarian'];

  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Denied', 'Gallery permission is required to upload a profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (setUserProfile) {
      setUserProfile({ name, skill, diet, avatarUri });
      if (showToast) {
        showToast('Chef preferences successfully saved!', 'success');
      } else {
        Alert.alert('Profile Saved', 'Your chef preferences have been updated!');
      }
    }
  };

  const firstLetter = name ? name.trim().charAt(0).toUpperCase() : 'C';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollPadding}>
      <Text style={styles.title}>👤 User Profile</Text>
      <Text style={styles.desc}>Customize your culinary preferences and dietary settings to personalize your AI Chef.</Text>

      {/* Profile Card Header */}
      <GlassCard style={styles.headerCard}>
        <TouchableOpacity style={styles.avatarWrapper} onPress={pickAvatar} activeOpacity={0.8}>
          <View style={styles.avatarContainer}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarLetter}>{firstLetter}</Text>
            )}
          </View>
          <View style={styles.cameraIconWrap}>
            <Camera size={12} color="#fff" />
          </View>
        </TouchableOpacity>
        
        <Text style={styles.profileName}>{name}</Text>
        <Text style={styles.profileMeta}>{skill} | {diet === 'None' ? 'No Dietary Restrictions' : `${diet} Diet`}</Text>
      </GlassCard>

      {/* Editing Form */}
      <GlassCard style={styles.card}>
        <Text style={styles.sectionHeader}>Culinary Profile Settings</Text>

        <Text style={styles.label}>Chef Name</Text>
        <View style={styles.inputContainer}>
          <User size={16} color={COLORS.textMuted} style={styles.inputIcon} />
          <TextInput 
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        {/* Skill Levels selection */}
        <Text style={styles.label}>Cooking Skill Level</Text>
        <View style={styles.selectorRow}>
          {skills.map((s) => (
            <TouchableOpacity 
              key={s} 
              style={[styles.chip, skill === s && styles.chipActive]}
              onPress={() => setSkill(s)}
            >
              <Award size={12} color={skill === s ? '#fff' : COLORS.textSecondary} />
              <Text style={[styles.chipLabel, skill === s && styles.chipLabelActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dietary Preferences selection */}
        <Text style={styles.label}>Dietary Preferences</Text>
        <View style={styles.selectorRow}>
          {diets.map((d) => (
            <TouchableOpacity 
              key={d} 
              style={[styles.chip, diet === d && styles.chipActive]}
              onPress={() => setDiet(d)}
            >
              <Dumbbell size={12} color={diet === d ? '#fff' : COLORS.textSecondary} />
              <Text style={[styles.chipLabel, diet === d && styles.chipLabelActive]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Sparkles size={16} color="#fff" />
          <Text style={styles.saveText}>Save Preferences</Text>
        </TouchableOpacity>
      </GlassCard>

      <View style={styles.infoBox}>
        <ShieldCheck size={18} color={COLORS.accentEmerald} />
        <Text style={styles.infoText}>
          Your dietary preferences are automatically injected into the AI Chef generator to suggest recipes that suit your diet perfectly.
        </Text>
      </View>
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
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 18,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 20,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(78, 142, 95, 0.1)',
    borderColor: COLORS.accentEmerald,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarLetter: {
    color: COLORS.accentEmerald,
    fontSize: 32,
    fontWeight: '800',
    fontFamily: 'System',
  },
  cameraIconWrap: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.accentEmerald,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileName: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  profileMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    padding: 20,
  },
  sectionHeader: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 16,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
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
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderColor: COLORS.border,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.accentEmerald,
    borderColor: COLORS.accentEmerald,
  },
  chipLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipLabelActive: {
    color: '#fff',
    fontWeight: '700',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 16,
  },
  saveText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(78, 142, 95, 0.03)',
    borderColor: 'rgba(78, 142, 95, 0.1)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 15,
  },
});
