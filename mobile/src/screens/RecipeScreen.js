import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ScrollView, Modal, Image, Alert } from 'react-native';
import { COLORS } from '../theme';
import RecipeCard from '../components/RecipeCard';
import Timer from '../components/Timer';
import GlassCard from '../components/GlassCard';
import { LOCAL_RECIPES, generateGeminiRecipes } from '../utils/gemini';
import { getItemEmoji } from '../utils/emojis';
import { X, Play, Volume2, Plus, ChefHat, Sparkles } from 'lucide-react-native';
import * as Speech from 'expo-speech';

export default function RecipeScreen({ navigation, route, inventory: propInventory = [], geminiApiKey: propGeminiApiKey, userProfile: propUserProfile = null, showToast: propShowToast }) {
  const inventory = route.params?.inventory !== undefined ? route.params.inventory : propInventory;
  const geminiApiKey = route.params?.geminiApiKey !== undefined ? route.params.geminiApiKey : propGeminiApiKey;
  const userProfile = route.params?.userProfile !== undefined ? route.params.userProfile : propUserProfile;
  const showToast = route.params?.showToast !== undefined ? route.params.showToast : propShowToast;
  const [recipes, setRecipes] = useState(LOCAL_RECIPES);
  const [loadingChef, setLoadingChef] = useState(false);

  // Cooking Theatre Modal state
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  // Calculate matching scores and sort
  const scoredRecipes = recipes.map(recipe => {
    let ownedCount = 0;
    recipe.ingredients.forEach(reqIng => {
      const owned = inventory.find(ownedIng => 
        ownedIng.name.toLowerCase().includes(reqIng.name.toLowerCase()) || 
        reqIng.name.toLowerCase().includes(ownedIng.name.toLowerCase())
      );
      if (owned) ownedCount++;
    });

    const matchPercent = recipe.ingredients.length > 0 
      ? Math.round((ownedCount / recipe.ingredients.length) * 100) 
      : 0;

    return { ...recipe, matchPercent, ownedCount };
  }).sort((a, b) => b.matchPercent - a.matchPercent);

  // Custom AI Chef Generator
  const handleAIchefGenerate = async () => {
    if (!geminiApiKey) {
      if (showToast) {
        showToast('Running under Simulation Engine.', 'error');
      } else {
        Alert.alert('Simulated Recipe Active', 'Running under Simulation Engine.');
      }
      return;
    }

    setLoadingChef(true);
    try {
      const custom = await generateGeminiRecipes(inventory, geminiApiKey, userProfile);
      const uniqueCustom = custom.map((recipe, index) => ({
        ...recipe,
        id: `${recipe.id || 'gemini_recipe'}_${Date.now()}_${index}`
      }));
      setRecipes(prev => [...uniqueCustom, ...prev]);
      if (showToast) {
        showToast('Gourmet AI Chef has customized fresh recipes!', 'success');
      } else {
        Alert.alert('Chef Success', 'Gourmet AI Chef has customized fresh recipes!');
      }
    } catch (err) {
      if (showToast) {
        showToast('Failed to generate custom recipes.', 'error');
      } else {
        Alert.alert('AI Chef Failed', 'Failed to generate custom recipes.');
      }
    } finally {
      setLoadingChef(false);
    }
  };

  // Voice Speech Coach Integration
  const toggleVoiceAssistant = async (stepText) => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      Speech.speak(stepText, {
        rate: 0.95,
        pitch: 1.0,
        onDone: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }
  };

  const handleCloseTheatre = () => {
    Speech.stop();
    setSpeaking(false);
    setSelectedRecipe(null);
    setActiveStep(0);
  };

  const handleStepSelect = (idx) => {
    setActiveStep(idx);
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>👨‍🍳 AI Chef Suggestions</Text>
          <Text style={styles.subtitle}>Gourmet recipes prioritized by fridge matches.</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.aiBtn, loadingChef && styles.aiBtnDisabled]} 
          onPress={handleAIchefGenerate}
          disabled={loadingChef}
        >
          <Sparkles size={14} color="#fff" />
          <Text style={styles.aiBtnLabel}>{loadingChef ? 'Cooking...' : 'AI Chef'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList 
        data={scoredRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        renderItem={({ item }) => (
          <RecipeCard 
            recipe={item}
            onPress={() => setSelectedRecipe(item)}
          />
        )}
      />

      {/* Immersive Cooking Theatre Modal */}
      {selectedRecipe && (
        <Modal 
          visible={true} 
          animationType="slide" 
          presentationStyle="fullScreen"
          onRequestClose={handleCloseTheatre}
        >
          <View style={styles.theatreContainer}>
            {/* Header Banner */}
            <View style={styles.theatreHero}>
              <Image source={{ uri: selectedRecipe.image }} style={styles.theatreImage} />
              <View style={styles.theatreOverlay} />
              
              <TouchableOpacity style={styles.closeBtn} onPress={handleCloseTheatre}>
                <X size={20} color="#fff" />
              </TouchableOpacity>
              
              <View style={styles.theatreHeaderInfo}>
                <Text style={styles.recipeTag}>{selectedRecipe.tag.toUpperCase()}</Text>
                <Text style={styles.theatreTitle}>{selectedRecipe.title}</Text>
                
                <View style={styles.recipeMetaRow}>
                  <Text style={styles.recipeMetaText}>⏱️ {selectedRecipe.prepTime}</Text>
                  <Text style={styles.recipeMetaText}>🔥 {selectedRecipe.calories}</Text>
                  <Text style={styles.recipeMetaText}>⭐ {selectedRecipe.difficulty}</Text>
                </View>
              </View>
            </View>

            {/* Immersive Body Scroll */}
            <ScrollView style={styles.theatreBody} contentContainerStyle={styles.theatreScrollPadding}>
              
              {/* Digital Timer Component */}
              <Timer />

              {/* Voice Speech Assistant Bar */}
              <GlassCard style={styles.coachBar}>
                <View style={styles.coachInfo}>
                  <Volume2 size={20} color={COLORS.accentEmerald} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.coachTitle}>Voice Assistant Coach</Text>
                      {speaking && (
                        <View style={styles.soundwaveRow}>
                          <View style={[styles.soundwaveBar, styles.wave1]} />
                          <View style={[styles.soundwaveBar, styles.wave2]} />
                          <View style={[styles.soundwaveBar, styles.wave3]} />
                          <View style={[styles.soundwaveBar, styles.wave4]} />
                        </View>
                      )}
                    </View>
                    <Text style={styles.coachDesc}>Chef will read active steps aloud while you cook.</Text>
                  </View>
                </View>
                
                <TouchableOpacity 
                  style={[styles.coachBtn, speaking && styles.coachBtnSpeaking]}
                  onPress={() => toggleVoiceAssistant(selectedRecipe.steps[activeStep])}
                >
                  <Text style={[styles.coachBtnLabel, speaking && styles.coachBtnLabelSpeaking]}>
                    {speaking ? 'Stop' : 'Read Step'}
                  </Text>
                </TouchableOpacity>
              </GlassCard>

              {/* Ingredients Checklist Section */}
              <Text style={styles.sectionHeader}>Required Ingredients</Text>
              <View style={styles.ingredientsBox}>
                {selectedRecipe.ingredients.map((req, idx) => {
                  const owned = inventory.find(i => 
                    i.name.toLowerCase().includes(req.name.toLowerCase()) || 
                    req.name.toLowerCase().includes(i.name.toLowerCase())
                  );
                  const emoji = getItemEmoji(req.name);

                  return (
                    <View 
                      key={idx} 
                      style={[
                        styles.ingRow, 
                        owned ? styles.ingRowOwned : styles.ingRowMissing
                      ]}
                    >
                      <Text style={styles.ingLeft}>
                        {emoji} {req.name.charAt(0).toUpperCase() + req.name.slice(1)}
                      </Text>
                      <Text style={styles.ingRight}>
                        {req.qty} {owned ? '🟢 Have' : '🔴 Missing'}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Step Timeline Section */}
              <Text style={styles.sectionHeader}>Preparation Timeline</Text>
              {selectedRecipe.steps.map((step, idx) => {
                const isActive = activeStep === idx;
                return (
                  <TouchableOpacity 
                    key={idx} 
                    style={[styles.stepBlock, isActive && styles.stepBlockActive]}
                    onPress={() => handleStepSelect(idx)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.stepNumWrap, isActive && styles.stepNumWrapActive]}>
                      <Text style={[styles.stepNum, isActive && styles.stepNumActive]}>{idx + 1}</Text>
                    </View>
                    
                    <View style={styles.stepContent}>
                      <Text style={[styles.stepHeader, isActive && styles.stepHeaderActive]}>Step {idx + 1}</Text>
                      <Text style={[styles.stepText, isActive && styles.stepTextActive]}>{step}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </Modal>
      )}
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
    marginBottom: 16,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  aiBtnDisabled: {
    opacity: 0.6,
  },
  aiBtnLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  listPadding: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  theatreContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  theatreHero: {
    height: 220,
    position: 'relative',
    backgroundColor: '#000',
  },
  theatreImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  theatreOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 11, 17, 0.7)',
  },
  closeBtn: {
    position: 'absolute',
    top: 40,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  theatreHeaderInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  recipeTag: {
    color: COLORS.accentBlue,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  theatreTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  recipeMetaRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 8,
  },
  recipeMetaText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  theatreBody: {
    flex: 1,
  },
  theatreScrollPadding: {
    padding: 20,
    paddingBottom: 50,
  },
  coachBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderColor: COLORS.emeraldGlowBorder,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accentEmerald,
    marginBottom: 20,
  },
  coachInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  coachTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  coachDesc: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  coachBtn: {
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  coachBtnSpeaking: {
    backgroundColor: 'transparent',
    borderColor: COLORS.accentRose,
    borderWidth: 1,
  },
  coachBtnLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  coachBtnLabelSpeaking: {
    color: COLORS.accentRose,
  },
  sectionHeader: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 10,
  },
  ingredientsBox: {
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  ingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  ingRowOwned: {
    backgroundColor: 'rgba(16, 185, 129, 0.02)',
  },
  ingRowMissing: {
    backgroundColor: 'rgba(244, 63, 94, 0.02)',
  },
  ingLeft: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  ingRight: {
    fontSize: 12,
    fontWeight: '700',
  },
  stepBlock: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  stepBlockActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderColor: COLORS.accentBlue,
  },
  stepNumWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumWrapActive: {
    backgroundColor: COLORS.accentBlue,
  },
  stepNum: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  stepNumActive: {
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepHeader: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  stepHeaderActive: {
    color: COLORS.accentBlue,
  },
  stepText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  stepTextActive: {
    color: COLORS.textPrimary,
  },
  soundwaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 16,
  },
  soundwaveBar: {
    width: 2,
    backgroundColor: COLORS.accentEmerald,
    borderRadius: 1,
  },
  wave1: {
    height: 6,
  },
  wave2: {
    height: 12,
  },
  wave3: {
    height: 10,
  },
  wave4: {
    height: 4,
  },
});
