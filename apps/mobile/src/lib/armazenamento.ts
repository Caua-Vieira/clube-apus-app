/**
 * Armazenamento chave/valor da sessão.
 * No celular usa o SecureStore (criptografado); na web o SecureStore não existe,
 * então cai para o localStorage do navegador.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const web = Platform.OS === 'web';

export async function lerItem(chave: string): Promise<string | null> {
  if (web) return globalThis.localStorage?.getItem(chave) ?? null;
  return SecureStore.getItemAsync(chave);
}

export async function salvarItem(chave: string, valor: string): Promise<void> {
  if (web) return void globalThis.localStorage?.setItem(chave, valor);
  return SecureStore.setItemAsync(chave, valor);
}

export async function removerItem(chave: string): Promise<void> {
  if (web) return void globalThis.localStorage?.removeItem(chave);
  return SecureStore.deleteItemAsync(chave);
}
