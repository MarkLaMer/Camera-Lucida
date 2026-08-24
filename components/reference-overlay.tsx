import {
  Canvas,
  ColorMatrix,
  Image as SkiaImage,
  useImage,
} from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

type ReferenceOverlayProps = {
  grayscale: boolean;
  opacity: number;
  resetToken: number;
  uri: string;
};

const MINIMUM_SCALE = 0.5;
const MAXIMUM_SCALE = 6;

const GRAYSCALE_MATRIX = [
  0.2126, 0.7152, 0.0722, 0, 0,
  0.2126, 0.7152, 0.0722, 0, 0,
  0.2126, 0.7152, 0.0722, 0, 0,
  0, 0, 0, 1, 0,
];

export function ReferenceOverlay({
  grayscale,
  opacity,
  resetToken,
  uri,
}: ReferenceOverlayProps) {
  const { height, width } = useWindowDimensions();
  const image = useImage(uri);
  const scale = useSharedValue(1);
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const gestureStartScale = useSharedValue(1);
  const gestureStartTranslationX = useSharedValue(0);
  const gestureStartTranslationY = useSharedValue(0);
  const gestureStartFocalX = useSharedValue(0);
  const gestureStartFocalY = useSharedValue(0);

  // A new photo or a reset returns the overlay to its fitted center position.
  useEffect(() => {
    scale.value = 1;
    translationX.value = 0;
    translationY.value = 0;
  }, [resetToken, scale, translationX, translationY, uri]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .maxPointers(1)
        .onStart(() => {
          gestureStartTranslationX.value = translationX.value;
          gestureStartTranslationY.value = translationY.value;
        })
        .onUpdate((event) => {
          translationX.value = gestureStartTranslationX.value + event.translationX;
          translationY.value = gestureStartTranslationY.value + event.translationY;
        }),
    [gestureStartTranslationX, gestureStartTranslationY, translationX, translationY]
  );

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .onStart((event) => {
          gestureStartScale.value = scale.value;
          gestureStartTranslationX.value = translationX.value;
          gestureStartTranslationY.value = translationY.value;
          gestureStartFocalX.value = event.focalX;
          gestureStartFocalY.value = event.focalY;
        })
        .onUpdate((event) => {
          const nextScale = Math.min(
            MAXIMUM_SCALE,
            Math.max(MINIMUM_SCALE, gestureStartScale.value * event.scale)
          );

          const scaleChange = nextScale / gestureStartScale.value;
          const focalOffsetX =
            gestureStartFocalX.value - width / 2 - gestureStartTranslationX.value;
          const focalOffsetY =
            gestureStartFocalY.value - height / 2 - gestureStartTranslationY.value;

          translationX.value =
            gestureStartTranslationX.value +
            (event.focalX - gestureStartFocalX.value) +
            focalOffsetX * (1 - scaleChange);
          translationY.value =
            gestureStartTranslationY.value +
            (event.focalY - gestureStartFocalY.value) +
            focalOffsetY * (1 - scaleChange);
          scale.value = nextScale;
        }),
    [
      gestureStartFocalX,
      gestureStartFocalY,
      gestureStartScale,
      gestureStartTranslationX,
      gestureStartTranslationY,
      height,
      scale,
      translationX,
      translationY,
      width,
    ]
  );

  const combinedGesture = useMemo(
    () => Gesture.Simultaneous(panGesture, pinchGesture),
    [panGesture, pinchGesture]
  );

  const animatedPositionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translationX.value }, { translateY: translationY.value }],
  }));

  const animatedScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View
        accessibilityHint="Drag with one finger. Pinch with two fingers to resize."
        accessibilityLabel="Selected reference image"
        accessibilityRole="image"
        accessible
        style={styles.gestureArea}>
        <Animated.View pointerEvents="none" style={[styles.imageLayer, animatedPositionStyle]}>
          <Animated.View style={[styles.imageLayer, animatedScaleStyle, { opacity }]}>
            <Canvas style={styles.image}>
              {image && (
                <SkiaImage
                  fit="contain"
                  height={height}
                  image={image}
                  width={width}
                  x={0}
                  y={0}>
                  {grayscale && <ColorMatrix matrix={GRAYSCALE_MATRIX} />}
                </SkiaImage>
              )}
            </Canvas>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  gestureArea: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  imageLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    flex: 1,
  },
});
