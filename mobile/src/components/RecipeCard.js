import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme';
import { Clock, Flame, ShieldAlert, Award } from 'lucide-react-native';

export default function RecipeCard({ recipe, onPress }) {
  const isMatchHigh = recipe.matchPercent >= 60;
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: recipe.image }} style={styles.image} />
      <View style={styles.gradientOverlay} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.tagContainer}>
            <Text style={styles.tagText}>{recipe.tag.toUpperCase()}</Text>
          </View>
          
          <View style={[styles.gauge, { 
            backgroundColor: isMatchHigh ? COLORS.emeraldGlow : COLORS.blueGlow,
            borderColor: isMatchHigh ? COLORS.emeraldGlowBorder : COLORS.blueGlowBorder
          }]}>
            <Text style={[styles.gaugeText, { color: isMatchHigh ? COLORS.accentEmerald : COLORS.accentBlue }]}>
              🎯 {recipe.matchPercent}% Match
            </Text>
          </View>
        </View>
        
        <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>
        
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Clock size={12} color="#e2e8f0" />
            <Text style={styles.metaText}>{recipe.prepTime}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Flame size={12} color="#e2e8f0" />
            <Text style={styles.metaText}>{recipe.calories}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Award size={12} color="#e2e8f0" />
            <Text style={styles.metaText}>{recipe.difficulty}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    borderColor: COLORS.border,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
    height: 170,
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 11, 17, 0.65)',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  gauge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  gaugeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 10,
    lineHeight: 22,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: '#e2e8f0',
    fontSize: 12,
  },
});
