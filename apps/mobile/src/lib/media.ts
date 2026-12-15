import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import type { MediaUploaded } from '@apus/shared';

import { api } from './api';

// Fotos de celular têm vários MB; reduzimos antes de enviar para caber no banco sem pesar.
const MAX_SIDE = 1080;

// Abre a galeria, reduz a foto e envia. Devolve o id da imagem, ou null se a pessoa cancelar.
export async function pickAndUploadPhoto(options: { square?: boolean } = {}): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: options.square ? [1, 1] : [4, 3],
    quality: 1,
  });
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  const landscape = (asset.width ?? 0) >= (asset.height ?? 0);
  const image = await ImageManipulator.manipulate(asset.uri)
    .resize(landscape ? { width: MAX_SIDE } : { height: MAX_SIDE })
    .renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!saved.base64) throw new Error('Não foi possível preparar a foto');

  const { id } = await api<MediaUploaded>('/media', {
    method: 'POST',
    body: { mimeType: 'image/jpeg', base64: saved.base64 },
  });
  return id;
}
