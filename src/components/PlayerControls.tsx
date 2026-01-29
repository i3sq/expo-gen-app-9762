import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

interface PlayerControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  title: string;
  isVisible: boolean;
  onPlayPause: () => void;
  onSeek: (value: number) => void;
  onSlidingStart: () => void;
  onSlidingComplete: (value: number) => void;
  onRewind: () => void;
  onForward: () => void;
  onToggleFullScreen: () => void;
  isFullScreen: boolean;
  onBack: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  title,
  isVisible,
  onPlayPause,
  onSeek,
  onSlidingStart,
  onSlidingComplete,
  onRewind,
  onForward,
  onToggleFullScreen,
  isFullScreen,
  onBack,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: isVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isVisible, fadeAnim]);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Animated.View 
      style={[
        styles.container, 
        { opacity: fadeAnim },
        isFullScreen && styles.fullScreenContainer
      ]}
      pointerEvents={isVisible ? 'auto' : 'none'}
    >
      {/* Top Header Section */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        
        <View style={styles.headerSpacer} />
      </View>

      {/* Center Controls Section */}
      <View style={styles.centerControls}>
        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={onRewind}
          activeOpacity={0.6}
        >
          <Ionicons name="play-back" size={36} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.playPauseButton} 
          onPress={onPlayPause}
          activeOpacity={0.8}
        >
          <Ionicons 
            name={isPlaying ? "pause" : "play"} 
            size={48} 
            color="#FFFFFF" 
            style={!isPlaying ? { marginLeft: 6 } : undefined}
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={onForward}
          activeOpacity={0.6}
        >
          <Ionicons name="play-forward" size={36} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Bottom Controls Section */}
      <View style={styles.bottomControls}>
        <View style={styles.sliderRow}>
          <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={Math.max(duration, 0)}
            value={currentTime}
            onValueChange={onSeek}
            onSlidingStart={onSlidingStart}
            onSlidingComplete={onSlidingComplete}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
            thumbTintColor="#007AFF"
            tapToSeek={true}
          />
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={onToggleFullScreen}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={isFullScreen ? "contract-outline" : "expand-outline"} 
              size={26} 
              color="#FFFFFF" 
            />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'space-between',
    paddingVertical: Platform.OS === 'ios' ? 60 : 30,
    paddingHorizontal: 20,
    zIndex: 100,
  },
  fullScreenContainer: {
    paddingVertical: 40,
    paddingHorizontal: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerSpacer: {
    width: 40,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 50,
  },
  playPauseButton: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  secondaryButton: {
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomControls: {
    width: '100%',
    marginBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 5,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 10,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    minWidth: 45,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  iconButton: {
    padding: 10,
  },
});

export default PlayerControls;