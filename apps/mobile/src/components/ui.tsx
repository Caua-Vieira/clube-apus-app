import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonOutline,
        pressed && { opacity: 0.8 },
      ]}>
      {loading ? (
        <ActivityIndicator color={primary ? Colors.navy : Colors.textLight} />
      ) : (
        <Text style={[styles.buttonText, { color: primary ? Colors.navy : Colors.textLight }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={Colors.textMuted} style={styles.input} {...props} />
    </View>
  );
}

/** Loading spinner, error message or empty-state message (in that order of precedence). */
export function Status({ loading, error, empty }: { loading: boolean; error: string | null; empty?: string }) {
  if (loading) return <ActivityIndicator color={Colors.blue} style={{ marginTop: Spacing.xl }} />;
  if (error) return <Text style={[styles.message, { color: Colors.red }]}>{error}</Text>;
  if (empty) return <Text style={styles.message}>{empty}</Text>;
  return null;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  button: { height: 54, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  buttonPrimary: { backgroundColor: Colors.yellow },
  buttonOutline: { borderWidth: 2, borderColor: Colors.navyBorder },
  buttonText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textLightSoft },
  input: {
    height: 52,
    borderRadius: Radius.sm,
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    color: Colors.text,
  },
  message: { textAlign: 'center', color: Colors.textMuted, marginTop: Spacing.xl },
});
