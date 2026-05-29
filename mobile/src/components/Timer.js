import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../theme';
import { Play, Pause, RotateCcw } from 'lucide-react-native';

export default function Timer() {
  const [seconds, setSeconds] = useState(300); // 5 minutes
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            Alert.alert('⏲️ Timer Complete', 'Kitchen timer has finished! Please check your food!');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setSeconds(300);
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.details}>
        <Text style={styles.icon}>⏱️</Text>
        <View>
          <Text style={styles.title}>Kitchen Timer</Text>
          <Text style={styles.desc}>Track active kitchen periods.</Text>
        </View>
      </View>
      
      <View style={styles.controlBox}>
        <Text style={styles.timerDigits}>{formatTime(seconds)}</Text>
        
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.btn} onPress={toggleTimer}>
            {isRunning ? (
              <Pause size={14} color={COLORS.accentAmber} />
            ) : (
              <Play size={14} color={COLORS.accentAmber} />
            )}
            <Text style={styles.btnText}>{isRunning ? 'Pause' : 'Start'}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.btn, styles.resetBtn]} onPress={resetTimer}>
            <RotateCcw size={12} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    borderColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  controlBox: {
    alignItems: 'center',
  },
  timerDigits: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.accentAmber,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  resetBtn: {
    borderColor: COLORS.border,
    paddingHorizontal: 6,
  },
  btnText: {
    color: COLORS.accentAmber,
    fontSize: 10,
    fontWeight: '700',
  },
});
