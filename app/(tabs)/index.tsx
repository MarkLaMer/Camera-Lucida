import Slider from '@react-native-community/slider';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Tabs } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, AppState, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReferenceOverlay } from '@/components/reference-overlay';

export default function HomeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [referenceImageUri, setReferenceImageUri] = useState<string | null>(null);
  const [referenceOpacity, setReferenceOpacity] = useState(0.5);
  const [referenceIsGrayscale, setReferenceIsGrayscale] = useState(false);
  const [referenceResetToken, setReferenceResetToken] = useState(0);
  const [cameraSessionKey, setCameraSessionKey] = useState(0);
  const safeAreaInsets = useSafeAreaInsets();

  // Ask once when iOS has not received a camera-permission decision yet.
  useEffect(() => {
    if (permission?.status === 'undetermined') {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  // iOS can suspend the camera while Photos or another app is open.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setCameraSessionKey((currentKey) => currentKey + 1);
      }
    });

    return () => subscription.remove();
  }, []);

  const handlePermissionPress = () => {
    if (permission?.canAskAgain) {
      void requestPermission();
      return;
    }

    if (Platform.OS === 'web') {
      Alert.alert(
        'Camera access is blocked',
        'Open iPhone Settings, choose Apps, Safari, Camera, then allow access and reopen Camera Lucida.'
      );
      return;
    }

    // After camera access is denied, iOS may require changing it in Settings.
    void Linking.openSettings();
  };

  const selectReferenceImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        preferredAssetRepresentationMode:
          ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
        quality: 1,
      });

      if (!result.canceled) {
        setReferenceImageUri(result.assets[0].uri);
        setReferenceOpacity(0.5);
        setReferenceIsGrayscale(false);
      }
    } catch {
      Alert.alert('Could not open Photos', 'Please try selecting the reference image again.');
    }
  };

  const resetReferenceTransform = () => {
    setReferenceResetToken((currentToken) => currentToken + 1);
  };

  let content;

  if (!permission) {
    content = (
      <View style={styles.permissionPanel}>
        <Text style={styles.message}>Checking camera permission...</Text>
      </View>
    );
  } else if (!permission.granted) {
    content = (
      <View style={styles.permissionPanel}>
        <Text style={styles.title}>Camera access is required</Text>
        <Text style={styles.message}>
          {permission.canAskAgain
            ? 'Allow Camera Lucida to use the rear camera so you can see your paper.'
            : Platform.OS === 'web'
              ? 'Camera access is turned off. Enable camera access for Safari in iPhone Settings.'
              : 'Camera access is turned off. Enable it in iPhone Settings to use Camera Lucida.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={handlePermissionPress}
          style={({ pressed }) => [styles.permissionButton, pressed && styles.buttonPressed]}>
          <Text style={styles.permissionButtonText}>
            {permission.canAskAgain
              ? 'Allow camera'
              : Platform.OS === 'web'
                ? 'Camera help'
                : 'Open Settings'}
          </Text>
        </Pressable>
      </View>
    );
  } else {
    content = (
      <>
        <CameraView key={cameraSessionKey} facing="back" style={styles.camera} />

        {referenceImageUri && (
          <ReferenceOverlay
            grayscale={referenceIsGrayscale}
            opacity={referenceOpacity}
            resetToken={referenceResetToken}
            uri={referenceImageUri}
          />
        )}

        <View
          style={[
            styles.controls,
            { paddingBottom: Math.max(safeAreaInsets.bottom, 12) },
          ]}>
          <View style={styles.actionRow}>
            <Pressable
              accessibilityLabel={
                referenceImageUri
                  ? 'Choose a different reference photo'
                  : 'Choose a reference photo'
              }
              accessibilityRole="button"
              onPress={selectReferenceImage}
              style={({ pressed }) => [
                styles.photoButton,
                !referenceImageUri && styles.photoButtonWide,
                pressed && styles.buttonPressed,
              ]}>
              <Text numberOfLines={1} style={styles.photoButtonText}>
                {referenceImageUri ? 'Change photo' : 'Choose photo'}
              </Text>
            </Pressable>

            {referenceImageUri && (
              <>
                <Pressable
                  accessibilityLabel="Grayscale reference image"
                  accessibilityRole="switch"
                  accessibilityState={{ checked: referenceIsGrayscale }}
                  onPress={() => setReferenceIsGrayscale((currentValue) => !currentValue)}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    referenceIsGrayscale && styles.secondaryButtonActive,
                    pressed && styles.buttonPressed,
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.secondaryButtonText,
                      referenceIsGrayscale && styles.secondaryButtonTextActive,
                    ]}>
                    Grayscale
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityLabel="Reset reference image position and zoom"
                  accessibilityRole="button"
                  onPress={resetReferenceTransform}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.buttonPressed,
                  ]}>
                  <Text numberOfLines={1} style={styles.secondaryButtonText}>
                    Reset
                  </Text>
                </Pressable>
              </>
            )}
          </View>

          {referenceImageUri && (
            <>
              <View style={styles.opacityControl}>
                <View style={styles.opacityHeader}>
                  <Text style={styles.controlLabel}>Opacity</Text>
                  <Text style={styles.opacityValue}>{Math.round(referenceOpacity * 100)}%</Text>
                </View>
                <Slider
                  accessibilityLabel="Reference image opacity"
                  accessibilityValue={{
                    min: 0,
                    max: 100,
                    now: Math.round(referenceOpacity * 100),
                    text: `${Math.round(referenceOpacity * 100)} percent`,
                  }}
                  maximumTrackTintColor="rgba(255, 255, 255, 0.35)"
                  maximumValue={1}
                  minimumTrackTintColor="#ffffff"
                  minimumValue={0}
                  onValueChange={setReferenceOpacity}
                  step={0.05}
                  style={styles.slider}
                  thumbTintColor="#ffffff"
                  value={referenceOpacity}
                />
              </View>

              <Text style={styles.gestureHint}>
                Drag with one finger. Pinch with two fingers to zoom.
              </Text>
            </>
          )}
        </View>
      </>
    );
  }

  return (
    <View style={styles.container}>
      <Head>
        <title>Camera Lucida</title>
      </Head>
      <Tabs.Screen options={{ tabBarStyle: { display: 'none' } }} />
      <StatusBar hidden={permission?.granted} style={permission?.granted ? 'light' : 'dark'} />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 2,
    paddingTop: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  photoButton: {
    flex: 1.25,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#1769e0',
  },
  photoButtonWide: {
    flex: 1,
  },
  photoButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  secondaryButtonActive: {
    backgroundColor: 'white',
  },
  secondaryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButtonTextActive: {
    color: 'black',
  },
  opacityControl: {
    marginTop: 10,
  },
  opacityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  opacityValue: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  slider: {
    height: 34,
    marginHorizontal: -4,
  },
  gestureHint: {
    marginTop: 4,
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  permissionPanel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: 'white',
  },
  title: {
    marginBottom: 12,
    color: 'black',
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    color: 'black',
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  permissionButton: {
    marginTop: 24,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#1769e0',
  },
  buttonPressed: {
    opacity: 0.75,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
});
