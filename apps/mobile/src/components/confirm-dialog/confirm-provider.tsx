import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { ConfirmContext, type ConfirmOptions } from './confirm-context';

type ResolvedConfirmOptions = Required<ConfirmOptions>;

interface PendingConfirm {
  options: ResolvedConfirmOptions;
  resolve: (value: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback((opts: ConfirmOptions | string) => {
    const options: ConfirmOptions = typeof opts === 'string' ? { message: opts } : opts;
    const danger = options.danger ?? false;

    return new Promise<boolean>((resolve) => {
      setPending({
        options: {
          title: options.title ?? 'Confirmar ação',
          message: options.message,
          confirmLabel: options.confirmLabel ?? 'Confirmar',
          cancelLabel: options.cancelLabel ?? 'Cancelar',
          danger,
          icon: options.icon ?? (danger ? 'alert-circle-outline' : 'help-circle-outline'),
        },
        resolve,
      });
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    setPending((current) => {
      current?.resolve(value);
      return null;
    });
  }, []);

  const options = pending?.options;
  const accent = options?.danger ? Colors.red : Colors.navy;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        visible={!!pending}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => settle(false)}>
        <Pressable style={styles.overlay} onPress={() => settle(false)}>
          {options && (
            // Pressable vazio para o toque dentro do card não fechar o modal.
            <Pressable style={styles.dialog} onPress={() => {}} accessibilityRole="alert">
              <View style={[styles.iconCircle, { backgroundColor: options.danger ? '#FBEAEA' : Colors.cardSoft }]}>
                <Ionicons name={options.icon} size={28} color={accent} />
              </View>
              <Text style={styles.title}>{options.title}</Text>
              <Text style={styles.message}>{options.message}</Text>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => settle(false)}
                  style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}>
                  <Text style={[styles.buttonText, { color: Colors.navy }]}>{options.cancelLabel}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => settle(true)}
                  style={({ pressed }) => [styles.button, { backgroundColor: accent }, pressed && styles.pressed]}>
                  <Text style={[styles.buttonText, { color: Colors.textLight }]}>{options.confirmLabel}</Text>
                </Pressable>
              </View>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </ConfirmContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 31, 79, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: { fontSize: 20, fontWeight: '800', color: Colors.text, textAlign: 'center' },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  actions: { flexDirection: 'row', gap: Spacing.md, alignSelf: 'stretch' },
  button: { flex: 1, height: 48, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: Colors.cardSoft },
  buttonText: { fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
