import type Ionicons from '@expo/vector-icons/Ionicons';
import { createContext } from 'react';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export type ConfirmContextValue = (options: ConfirmOptions | string) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmContextValue | null>(null);
