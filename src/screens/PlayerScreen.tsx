import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  BackHandler,
  Platform,
  Dimensions,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus, AVPlaybackStatusSuccess } from 'expo-av';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types/navigation';

type PlayerScreenRouteProp = RouteProp<RootStackParamList, 'PlayerScreen'>;

const PlayerScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<PlayerScreenRouteProp>();
  const insets = useSafeAreaInsets();
  const { videoUrl, episodeTitle, animeTitle } = route.params;

  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatusSuccess | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null);

  const exitPlayer = useCallback(async () => {
    try {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    } catch (e) {
      console.warn('Orientation lock failed', e);
    }
    navigation.goBack();
  }, [navigation]);

  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeout.current) {
      clearTimeout(controlsTimeout.current);
    }
    controlsTimeout.current = setTimeout(() => {
      if (status?.isPlaying) {
        setShowControls(false);
      }
    }, 4000);
  }, [status?.isPlaying]);

  useEffect(() => {
    const enableLandscape = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      } catch (e) {
        console.warn('Orientation lock failed', e);
      }
    };
    enableLandscape();

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      exitPlayer();
      return true;
    });

    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
      backHandler.remove();
      if (controlsTimeout.current) {
        clearTimeout(controlsTimeout.current);
      }
    };
  }, [exitPlayer]);

  const togglePlayPause = async () => {
    if (!videoRef.current || !status) return;
    if (status.isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
    resetControlsTimer();
  };

  const handleSeek = async (value: number) => {
    if (!videoRef.current || !status?.durationMillis) return;
    const seekPosition = value * status.durationMillis;
    await videoRef.current.setPositionAsync(seekPosition);
    resetControlsTimer();
  };

  const skipForward = async () => {
    if (!videoRef.current || !status) return;
    const newPos = Math.min(status.positionMillis + 10000, status.durationMillis || 0);
    await videoRef.current.setPositionAsync(newPos);
    resetControlsTimer();
  };

  const skipBackward = async () => {
    if (!videoRef.current || !status) return;
    const newPos = Math.max(status.positionMillis - 10000, 0);
    await videoRef.current.setPositionAsync(newPos);
    resetControlsTimer();
  };

  const formatTime = (millis: number) => {
    if (!millis || isNaN(millis)) return '0:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleMainPress = () => {
    if (showControls) {
      setShowControls(false);
    } else {
      resetControlsTimer();
    }
  };

  const onPlaybackStatusUpdate = (s: AVPlaybackStatus) => {
    if (s.isLoaded) {
      setStatus(s);
      setIsBuffering(s.isBuffering);
      // If video finishes, show controls
      if (s.didJustFinish) {
        setShowControls(true);
      }
    } else if (s.error) {
      console.error(`Playback Error: ${s.error}`);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      <Video
        ref={videoRef}
        source={{ uri: videoUrl }}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
        onLoadStart={() => setIsBuffering(true)}
      />

      <TouchableOpacity 
        activeOpacity={1} 
        style={styles.overlay} 
        onPress={handleMainPress}
      >
        {isBuffering && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FF3B30" />
          </View>
        )}

        {showControls && (
          <View style={styles.controlsContainer}>
            {/* Header */}
            <View style={[
              styles.header, 
              { 
                paddingTop: Math.max(insets.top, 20), 
                paddingHorizontal: Math.max(insets.left, 20) 
              }
            ]}>
              <TouchableOpacity onPress={exitPlayer} style={styles.iconButton}>
                <Ionicons name="chevron-back" size={28} color="#FFF" />
              </TouchableOpacity>
              <View style={styles.headerTextContainer}>
                <Text style={styles.animeTitleText} numberOfLines={1}>{animeTitle}</Text>
                <Text style={styles.episodeTitleText} numberOfLines={1}>{episodeTitle}</Text>
              </View>
              <View style={{ width: 48 }} /> 
            </View>

            {/* Center Controls */}
            <View style={styles.centerControls}>
              <TouchableOpacity onPress={skipBackward} style={styles.iconButton}>
                <Ionicons name="play-back" size={40} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity onPress={togglePlayPause} style={styles.playPauseButton}>
                <Ionicons 
                  name={status?.isPlaying ? "pause" : "play"} 
                  size={50} 
                  color="#FFF" 
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={skipForward} style={styles.iconButton}>
                <Ionicons name="play-forward" size={40} color="#FFF" />
              </TouchableOpacity>
            </View>

            {/* Bottom Controls */}
            <View style={[
              styles.footer, 
              { 
                paddingBottom: Math.max(insets.bottom, 20), 
                paddingHorizontal: Math.max(insets.left, 20) 
              }
            ]}>
              <Text style={styles.timeText}>
                {status ? formatTime(status.positionMillis) : '0:00'}
              </Text>
              
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={status && status.durationMillis ? status.positionMillis / status.durationMillis : 0}
                onSlidingComplete={handleSeek}
                minimumTrackTintColor="#FF3B30"
                maximumTrackTintColor="rgba(255,255,255,0.3)"
                thumbTintColor="#FF3B30"
              />

              <Text style={styles.timeText}>
                {status ? formatTime(status.durationMillis || 0) : '0:00'}
              </Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'space-between',
  },
  centerContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  animeTitleText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  episodeTitleText: {
    color: '#CCC',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  playPauseButton: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 50,
  },
  iconButton: {
    padding: 10,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 15,
  },
  timeText: {
    color: '#FFF',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    minWidth: 50,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default PlayerScreen;