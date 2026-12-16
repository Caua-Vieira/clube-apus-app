import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { dateTime } from '@/lib/dates';
import { currentYear, useReceipts, type Receipt } from '@/lib/receipts';

// Na tela inicial: só aparece enquanto a ficha deste ano está em aberto neste aparelho.
export function RegistrationHomeCard() {
  const receipts = useReceipts();
  if (receipts === null || receipts.length > 0) return null;
  return (
    <Link href="/registration" asChild>
      <Pressable accessibilityRole="link" style={styles.card}>
        <Ionicons name="document-text-outline" size={26} color={Colors.blue} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Ficha do desbravador {currentYear()}</Text>
          <Text style={styles.text}>Preencha o cadastro e a ficha médica pelo app.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </Pressable>
    </Link>
  );
}

function sentText(r: Receipt) {
  return r.sentAt ? `Enviada em ${dateTime(r.sentAt)}` : 'Já recebida pelo clube';
}

// Na aba Contato: mostra o que já foi enviado e deixa preencher a ficha de outro desbravador.
export function RegistrationSection() {
  const receipts = useReceipts();
  if (receipts === null) return null;
  return (
    <View style={{ gap: Spacing.md }}>
      {receipts.map((r) => (
        <View key={`${r.fullName}${r.birthDate}`} style={styles.card}>
          <Ionicons name="checkmark-circle" size={26} color={Colors.green} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Ficha de {r.fullName}</Text>
            <Text style={styles.text}>{sentText(r)}</Text>
          </View>
        </View>
      ))}
      <Link href="/registration" asChild>
        <Pressable accessibilityRole="link" style={styles.card}>
          <Ionicons name="document-text-outline" size={26} color={Colors.blue} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{receipts.length === 0 ? 'Preencher a ficha' : 'Ficha de outro desbravador'}</Text>
            <Text style={styles.text}>Cadastro e ficha médica de {currentYear()}.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text },
  text: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
});
