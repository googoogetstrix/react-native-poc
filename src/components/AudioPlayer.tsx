
import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import {
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import playlist from '@/constants/playlist';

// Adjust this import path to your playlist file.

type Track = (typeof playlist)[number];

export default function AudioPlayer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const player = useAudioPlayer(playlist[0]?.audioUrl ?? null);
  const status = useAudioPlayerStatus(player);

  // Used to coordinate loading and autoplay after replacing a source.
  const pendingPlay = useRef(false);
  const sawLoading = useRef(false);
  const pendingPosition = useRef(0);

  // Prevent the initial track from autoplaying more than once.
  const initialAutoplayAttempted = useRef(false);

  // Prevent duplicate track-finished events.
  const completionHandled = useRef(false);

  const currentTrack = playlist[currentIndex];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Load a track, wait for it to finish loading, then play it.
  const playTrack = (track: Track, position = 0) => {
    console.log('Replacing audio source:', track.title);

    const index = playlist.findIndex(item => item.id === track.id);

    if (index === -1) return;

    setCurrentIndex(index);
    setErrorMessage(null);

    completionHandled.current = false;
    pendingPlay.current = true;
    sawLoading.current = false;
    pendingPosition.current = position;

    player.replace(track.audioUrl);
    player.play()
  };

  // Play the next track, or stop if the playlist has ended.
  const playNextTrack = () => {
    console.log('playNextTrack() , Moving to next track');
    const nextIndex = currentIndex + 1;

    if (nextIndex >= playlist.length) {
      completionHandled.current = true;
      player.pause();
      return;
    }

    playTrack(playlist[nextIndex], 0);
  };

  // Retry the current track.
  const retryCurrentTrack = () => {
    if (!currentTrack) return;

    playTrack(currentTrack, 0);
  };

  // 1. Listen for loading, errors and track completion.
  useEffect(() => {
    const subscription = player.addListener(
      'playbackStatusUpdate',
      async (playbackStatus) => {
        // Wait until the replacement source has loaded.
        if (pendingPlay.current) {
          if (!playbackStatus.isLoaded) {
            sawLoading.current = true;
          } else if (sawLoading.current) {
            pendingPlay.current = false;
            sawLoading.current = false;

            try {
              await player.seekTo(pendingPosition.current);
              player.play();
            } catch (error) {
              console.error('Unable to start track:', error);
              setErrorMessage('Unable to start this track.');
            }
          }
        }

        // Automatically advance when the current track finishes.
        if (
          playbackStatus.didJustFinish &&
          !completionHandled.current
        ) {
            console.log("Did Just Finished")
          completionHandled.current = true;
          playNextTrack();
        }
      }
    );

    return () => subscription.remove();
  }, [player, currentIndex]);

  // 2. Autoplay the first track at 00:30 once it has loaded.
  useEffect(() => {
    if (
      !status.isLoaded ||
      initialAutoplayAttempted.current ||
      playlist.length === 0
    ) {
        console.log("RETURNED WITHOUT DOING STUFF?")
      return;
    }

    initialAutoplayAttempted.current = true;

    const startInitialTrack = async () => {
      try {
        // await player.seekTo(Math.min(150, status.duration));
        await player.seekTo(150);

        console.log('Current position after seek:', player.currentTime);
        console.log('Player time:', player.currentTime);
        console.log('Duration:', player.duration);
        console.log('Loaded:', player.isLoaded);

        player.play();
      } catch (error) {
        console.error('Initial playback failed:', error);
        setErrorMessage('Unable to start playback.');
      }
    };

    startInitialTrack();
  }, [status.isLoaded, player]);

  // Display playback errors.
  useEffect(() => {
    if (status.error) {
      setErrorMessage(status.error);
    }
  }, [status.error]);

  if (!currentTrack) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Playlist is empty</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Music Room Player</Text>

      {currentTrack.artworkUrl ? (
        <Image
          source={{ uri: currentTrack.artworkUrl }}
          style={styles.artwork}
        />
      ) : null}

      <Text style={styles.trackTitle}>{currentTrack.title}</Text>
      <Text style={styles.artist}>{currentTrack.artist}</Text>

      <Text style={styles.timer}>
        {formatTime(status.currentTime ?? 0)}
      </Text>

      <Text style={styles.duration}>
        / {formatTime(status.duration || currentTrack.duration)}
      </Text>

      {status.isBuffering && (
        <Text style={styles.loading}>Buffering...</Text>
      )}

      {errorMessage && (
        <View style={styles.errorContainer}>
          <Text style={styles.error}>{errorMessage}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={retryCurrentTrack}
          >
            <Text style={styles.buttonText}>RETRY</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.controls}>
        <Pressable
          style={styles.button}
          onPress={() =>
            player.seekTo(Math.max(0, status.currentTime - 10))
          }
        >
          <Text style={styles.buttonText}>-10s</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() =>
            player.seekTo(Math.max(0, status.currentTime + 10))
          }
        >
          <Text style={styles.buttonText}>+10s</Text>
        </Pressable>

        <Pressable
          style={styles.playButton}
          onPress={() => {
            if (status.playing) {
              player.pause();
            } else {
              player.play();
            }
          }}
        >
          <Text style={styles.playButtonText}>
            {status.playing ? 'PAUSE' : 'PLAY'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={playNextTrack}
        >
          <Text style={styles.buttonText}>NEXT</Text>
        </Pressable>
      </View>

      <Text style={styles.status}>
        {status.playing ? 'Now Playing' : 'Paused'}
      </Text>

      <View style={styles.playlistContainer}>
        <Text style={styles.playlistHeading}>Playlist</Text>

        {playlist.map((track, index) => {
          const isCurrent = index === currentIndex;

          return (
            <Pressable
              key={track.id}
              style={[
                styles.trackItem,
                isCurrent && styles.activeTrack,
              ]}
              onPress={() => playTrack(track, 0)}
            >
              <View style={styles.trackInfo}>
                <Text
                  style={[
                    styles.trackItemTitle,
                    isCurrent && styles.activeText,
                  ]}
                >
                  {isCurrent ? '▶  ' : ''}
                  {track.title}
                </Text>

                <Text style={styles.trackItemArtist}>
                  {track.artist}
                </Text>
              </View>

              <Text style={styles.trackDuration}>
                {formatTime(track.duration)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    width: '100%',
    backgroundColor: '#101010',
    alignItems: 'center',
    padding: 24,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  artwork: {
    width: 180,
    height: 180,
    borderRadius: 12,
    marginBottom: 20,
  },
  trackTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  artist: {
    color: '#BBBBBB',
    fontSize: 16,
    marginTop: 6,
    marginBottom: 24,
  },
  timer: {
    color: '#FFFFFF',
    fontSize: 64,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  duration: {
    color: '#BBBBBB',
    fontSize: 20,
    marginTop: 8,
  },
  loading: {
    color: '#FFCC66',
    marginTop: 16,
  },
  errorContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  error: {
    color: '#FF6666',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#664444',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 32,
  },
  button: {
    backgroundColor: '#444444',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  playButton: {
    backgroundColor: '#00A86B',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  status: {
    color: '#00E69A',
    fontSize: 16,
    marginTop: 24,
  },
  playlistContainer: {
    width: '100%',
    maxWidth: 500,
    marginTop: 40,
  },
  playlistHeading: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  trackItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#222222',
    padding: 16,
    borderRadius: 10,
    marginBottom: 8,
  },
  activeTrack: {
    backgroundColor: '#174D3A',
    borderWidth: 1,
    borderColor: '#00A86B',
  },
  trackInfo: {
    flex: 1,
  },
  trackItemTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  activeText: {
    color: '#00E69A',
  },
  trackItemArtist: {
    color: '#AAAAAA',
    fontSize: 13,
    marginTop: 4,
  },
  trackDuration: {
    color: '#BBBBBB',
    marginLeft: 12,
  },
});
