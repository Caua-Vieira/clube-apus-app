import { Image, type ImageStyle } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp } from 'react-native';

import { Colors } from '@/constants/theme';
import { mediaSource } from '@/lib/api';

export function Photo({ id, style }: { id: string; style?: StyleProp<ImageStyle> }) {
  return <Image source={mediaSource(id)} style={style} contentFit="cover" transition={150} />;
}

// Foto redonda do contato; sem foto, mostra a inicial do nome.
export function Avatar({ name, photoId, size = 48 }: { name: string; photoId: string | null; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (photoId) return <Photo id={photoId} style={shape} />;
  return (
    <View style={[styles.initial, shape]}>
      <Text style={[styles.initialText, { fontSize: size * 0.36 }]}>{name.trim()[0]?.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  initial: { backgroundColor: Colors.navy, alignItems: 'center', justifyContent: 'center' },
  initialText: { color: Colors.yellow, fontWeight: '800' },
});
