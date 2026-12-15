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
        <ActivityIndicator color={Colors.navy} />
      ) : (
        <Text style={[styles.buttonText, { color: Colors.navy }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  error,
  tone = 'onDark',
  multiline,
  style,
  ...props
}: TextInputProps & { label: string; error?: string; tone?: 'onDark' | 'onLight' }) {
  const onLight = tone === 'onLight';
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, onLight && { color: Colors.text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={Colors.textMuted}
        multiline={multiline}
        style={[
          styles.input,
          onLight && styles.inputOnLight,
          multiline && styles.inputMultiline,
          !!error && { borderColor: Colors.red },
          style,
        ]}
        {...props}
      />
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, { color: Colors.text }]}>{label}</Text>
      <View style={styles.chips}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option.value)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && { color: Colors.textLight }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function MultiChips({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, { color: Colors.text }]}>{label}</Text>
      <View style={styles.chips}>
        {options.map((option) => {
          const active = value.includes(option);
          return (
            <Pressable
              key={option}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              onPress={() => onChange(active ? value.filter((v) => v !== option) : [...value, option])}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && { color: Colors.textLight }]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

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
  inputOnLight: { borderWidth: 1.5, borderColor: Colors.border },
  inputMultiline: { height: 120, paddingTop: Spacing.md, textAlignVertical: 'top' },
  fieldError: { color: Colors.red, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    minHeight: 44,
    paddingHorizontal: Spacing.lg,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  chipText: { color: Colors.text, fontWeight: '600', fontSize: 14 },
  message: { textAlign: 'center', color: Colors.textMuted, marginTop: Spacing.xl },
});
