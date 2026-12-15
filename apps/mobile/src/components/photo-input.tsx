import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { pickAndUploadPhoto } from '@/lib/media';

import { Avatar, Photo } from './photo';

// Escolhe uma foto da galeria e já envia; o formulário só guarda o id.
function usePhotoUpload(onUploaded: (id: string) => void, square: boolean) {
  const [uploading, setUploading] = useState(false);

  async function pick() {
    setUploading(true);
    try {
      const id = await pickAndUploadPhoto({ square });
      if (id) onUploaded(id);
    } catch (e) {
      Alert.alert('Não foi possível enviar a foto', e instanceof Error ? e.message : undefined);
    } finally {
      setUploading(false);
    }
  }

  return { uploading, pick };
}

export function AvatarInput({
  name,
  photoId,
  onChange,
}: {
  name: string;
  photoId: string | null;
  onChange: (id: string | null) => void;
}) {
  const { uploading, pick } = usePhotoUpload(onChange, true);

  return (
    <View style={styles.avatarRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photoId ? 'Trocar foto' : 'Escolher foto'}
        onPress={pick}
        disabled={uploading}>
        <Avatar name={name || '?'} photoId={photoId} size={88} />
        <View style={styles.avatarBadge}>
          <Ionicons name="camera" size={14} color={Colors.textLight} />
        </View>
        {uploading && (
          <View style={styles.avatarLoading}>
            <ActivityIndicator color={Colors.textLight} />
          </View>
        )}
      </Pressable>
      <View style={{ gap: Spacing.sm }}>
        <Pressable accessibilityRole="button" onPress={pick} disabled={uploading} style={styles.linkButton}>
          <Ionicons name="image-outline" size={18} color={Colors.blue} />
          <Text style={styles.linkText}>{photoId ? 'Trocar foto' : 'Escolher foto'}</Text>
        </Pressable>
        {photoId && (
          <Pressable accessibilityRole="button" onPress={() => onChange(null)} style={styles.linkButton}>
            <Ionicons name="close-circle-outline" size={18} color={Colors.red} />
            <Text style={[styles.linkText, { color: Colors.red }]}>Remover foto</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function GalleryInput({
  photoIds,
  max,
  onChange,
}: {
  photoIds: string[];
  max: number;
  onChange: (ids: string[]) => void;
}) {
  const { uploading, pick } = usePhotoUpload((id) => onChange([...photoIds, id]), false);

  return (
    <View style={styles.grid}>
      {photoIds.map((id) => (
        <View key={id} style={styles.tile}>
          <Photo id={id} style={styles.tileImage} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remover foto"
            onPress={() => onChange(photoIds.filter((p) => p !== id))}
            style={styles.remove}>
            <Ionicons name="close" size={16} color={Colors.textLight} />
          </Pressable>
        </View>
      ))}
      {photoIds.length < max && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Adicionar foto"
          onPress={pick}
          disabled={uploading}
          style={[styles.tile, styles.addTile]}>
          {uploading ? (
            <ActivityIndicator color={Colors.blue} />
          ) : (
            <>
              <Ionicons name="add" size={28} color={Colors.blue} />
              <Text style={styles.addText}>Foto</Text>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  avatarLoading: {
    ...StyleSheet.absoluteFill,
    borderRadius: 44,
    backgroundColor: 'rgba(13,31,79,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.blue,
    borderWidth: 2,
    borderColor: Colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 },
  linkText: { color: Colors.blue, fontWeight: '700', fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tile: { width: '31%', aspectRatio: 4 / 3, borderRadius: Radius.sm, overflow: 'hidden' },
  tileImage: { width: '100%', height: '100%' },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(13,31,79,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.blue,
    backgroundColor: Colors.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: Colors.blue, fontWeight: '700', fontSize: 12 },
});
