/**
 * Key/value storage for the session.
 * On devices it uses SecureStore (encrypted); SecureStore doesn't exist on web,
 * so there it falls back to the browser's localStorage.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export async function getItem(key: string): Promise<string | null> {
  if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) return void globalThis.localStorage?.setItem(key, value);
  return SecureStore.setItemAsync(key, value);
}

export async function removeItem(key: string): Promise<void> {
  if (isWeb) return void globalThis.localStorage?.removeItem(key);
  return SecureStore.deleteItemAsync(key);
}
