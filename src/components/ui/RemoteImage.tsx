import { Image, ImageContentFit } from 'expo-image';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

interface RemoteImageProps {
  uri: string;
  /** Fixed height in px (used when aspectRatio is not set) */
  height?: number;
  aspectRatio?: number;
  contentFit?: ImageContentFit;
  containerStyle?: StyleProp<ViewStyle>;
  fill?: boolean;
}

/**
 * Remote images with explicit dimensions — expo-image does not size correctly
 * from NativeWind className alone on Android/iOS.
 */
export function RemoteImage({
  uri,
  height = 180,
  aspectRatio = 16 / 9,
  contentFit = 'cover',
  containerStyle,
  fill = false,
}: RemoteImageProps) {
  if (fill) {
    return (
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFillObject}
        contentFit={contentFit}
        transition={200}
      />
    );
  }

  const imageStyle = height
    ? { width: '100%' as const, height }
    : { width: '100%' as const, aspectRatio };

  return (
    <View style={[{ width: '100%', overflow: 'hidden' }, containerStyle]}>
      <Image source={{ uri }} style={imageStyle} contentFit={contentFit} transition={200} />
    </View>
  );
}
