import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  REGISTRATION_STEPS,
  SIGNATURE_FIELDS,
  detailKey,
  validateRegistration,
  type RegistrationSent,
  type RegistrationValues,
  type Signature,
} from '@apus/shared';

import { Header } from '@/components/header';
import { RegistrationField } from '@/components/registration-field';
import { SignaturePad } from '@/components/signature-pad';
import { Button, Card, Field, SectionTitle } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { ApiError, api } from '@/lib/api';
import { addReceipt, currentYear } from '@/lib/receipts';
import { pdfFileName, sharePdfBase64 } from '@/lib/download';
import { maskCpf } from '@/lib/masks';

// Etapas: 0 e 1 são as fichas; a 2 é a assinatura.
const SIGN_STEP = REGISTRATION_STEPS.length;
const TOTAL_STEPS = SIGN_STEP + 1;

// Chaves de cada etapa, para validar só o que está na tela.
const STEP_KEYS: string[][] = [
  ...REGISTRATION_STEPS.map((step) =>
    step.sections.flatMap((s) => s.fields.flatMap((f) => (f.kind === 'yesno' ? [f.key, detailKey(f.key)] : [f.key]))),
  ),
  [...Object.values(SIGNATURE_FIELDS), 'signature'],
];

const TITLES = [...REGISTRATION_STEPS.map((s) => s.title), 'Assinatura'];

export default function RegistrationScreen() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<RegistrationValues>({ [SIGNATURE_FIELDS.place]: 'São Roque, SP' });
  const [signature, setSignature] = useState<Signature>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<RegistrationSent | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [copying, setCopying] = useState(false);
  const [already, setAlready] = useState<string | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  function change(key: string, value: string | string[]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _removed, ...rest }) => rest);
  }

  function goTo(next: number) {
    setStep(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function showErrors(all: Record<string, string>, forStep: number) {
    const mine = Object.fromEntries(Object.entries(all).filter(([key]) => STEP_KEYS[forStep].includes(key)));
    setErrors(mine);
    return Object.keys(mine).length === 0;
  }

  function next() {
    const all = validateRegistration(values, signature);
    if (!showErrors(all, step)) {
      Alert.alert('Faltam informações', 'Confira os campos marcados em vermelho.');
      return;
    }
    goTo(step + 1);
  }

  async function submit() {
    const all = validateRegistration(values, signature);
    // Se algo ficou para trás, volta para a primeira etapa com problema.
    const firstBad = STEP_KEYS.findIndex((keys) => keys.some((k) => all[k]));
    if (firstBad !== -1) {
      showErrors(all, firstBad);
      goTo(firstBad);
      Alert.alert('Faltam informações', 'Confira os campos marcados em vermelho.');
      return;
    }
    setSending(true);
    try {
      const result = await api<RegistrationSent>('/registrations', { method: 'POST', body: { values, signature } });
      await addReceipt({
        fullName: result.fullName,
        birthDate: values.birthDate as string,
        year: currentYear(),
        sentAt: result.sentAt,
      });
      setSent(result);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        // O servidor já tem a ficha deste ano (outro aparelho, ou envio anterior): o app também passa a saber.
        await addReceipt({
          fullName: values.fullName as string,
          birthDate: values.birthDate as string,
          year: currentYear(),
          sentAt: null,
        });
        setAlready(e.message);
      } else {
        Alert.alert('Não foi possível enviar', e instanceof Error ? e.message : undefined);
      }
    } finally {
      setSending(false);
    }
  }

  async function downloadCopy() {
    if (!sent) return;
    setCopying(true);
    try {
      await sharePdfBase64(sent.pdfBase64, pdfFileName('fichas', sent.fullName));
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setCopying(false);
    }
  }

  if (already) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.paper }}>
        <Header overline="FICHAS" title="Ficha já recebida" />
        <View style={[styles.content, { alignItems: 'center' }]}>
          <Ionicons name="information-circle" size={72} color={Colors.blue} />
          <Text style={styles.doneTitle}>Já temos esta ficha</Text>
          <Text style={styles.doneText}>{already}</Text>
          <View style={styles.doneActions}>
            <Button title="Voltar ao início" onPress={() => router.back()} />
          </View>
        </View>
      </View>
    );
  }

  if (sent) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.paper }}>
        <Header overline="FICHAS" title="Tudo certo!" />
        <View style={[styles.content, { alignItems: 'center' }]}>
          <Ionicons name="checkmark-circle" size={72} color={Colors.green} />
          <Text style={styles.doneTitle}>Fichas enviadas</Text>
          <Text style={styles.doneText}>
            A secretaria do clube recebeu o cadastro e a ficha médica de {sent.fullName}. Guarde uma cópia em PDF: ela só pode ser baixada agora.
          </Text>
          <View style={styles.doneActions}>
            <Button title="Baixar cópia em PDF" onPress={() => void downloadCopy()} loading={copying} />
            <Button title="Voltar ao início" variant="outline" onPress={() => router.back()} />
          </View>
        </View>
      </View>
    );
  }

  const isSign = step === SIGN_STEP;
  const current = REGISTRATION_STEPS[step];

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        scrollEnabled={!drawing}
        style={{ backgroundColor: Colors.paper }}
        keyboardShouldPersistTaps="handled">
        <Header withBack overline={`ETAPA ${step + 1} DE ${TOTAL_STEPS}`} title={TITLES[step]} />
        <View style={styles.content}>
          <View style={styles.progress}>
            {TITLES.map((_, i) => (
              <View key={i} style={[styles.bar, i <= step && { backgroundColor: Colors.yellow }]} />
            ))}
          </View>

          {step === 0 && (
            <Text style={styles.intro}>
              Preencha com os dados do desbravador. Campos com * são obrigatórios. Estas informações ficam só com a direção do clube.
            </Text>
          )}
          {step === 1 && (
            <Text style={styles.intro}>
              Estas informações ajudam a cuidar do seu filho em acampamentos e saídas. Responda com atenção: em caso de dúvida, fale com a direção.
            </Text>
          )}

          {current?.sections.map((section) => (
            <View key={section.title} style={{ gap: Spacing.md }}>
              <SectionTitle>{section.title}</SectionTitle>
              <Card style={{ gap: Spacing.lg }}>
                {section.fields.map((field) => (
                  <RegistrationField key={field.key} field={field} values={values} errors={errors} onChange={change} />
                ))}
              </Card>
            </View>
          ))}

          {isSign && (
            <View style={{ gap: Spacing.md }}>
              <Text style={styles.intro}>
                Me responsabilizo por todas as informações da Ficha de Cadastro e da Ficha Médica, e garanto como fiel e verdadeiro.
              </Text>
              <Card style={{ gap: Spacing.lg }}>
                <Field
                  tone="onLight"
                  label="Nome do responsável *"
                  value={(values[SIGNATURE_FIELDS.guardianName] as string) ?? ''}
                  onChangeText={(t) => change(SIGNATURE_FIELDS.guardianName, t)}
                  error={errors[SIGNATURE_FIELDS.guardianName]}
                  autoCapitalize="words"
                  maxLength={120}
                />
                <Field
                  tone="onLight"
                  label="CPF do responsável *"
                  value={(values[SIGNATURE_FIELDS.guardianCpf] as string) ?? ''}
                  onChangeText={(t) => change(SIGNATURE_FIELDS.guardianCpf, maskCpf(t))}
                  error={errors[SIGNATURE_FIELDS.guardianCpf]}
                  keyboardType="number-pad"
                  placeholder="000.000.000-00"
                />
                <Field
                  tone="onLight"
                  label="Local *"
                  value={(values[SIGNATURE_FIELDS.place] as string) ?? ''}
                  onChangeText={(t) => change(SIGNATURE_FIELDS.place, t)}
                  error={errors[SIGNATURE_FIELDS.place]}
                  maxLength={80}
                />
                <SignaturePad
                  value={signature}
                  onChange={(s) => {
                    setSignature(s);
                    // Sem checar o estado atual: o quadro guarda a primeira versão desta função.
                    setErrors(({ signature: _removed, ...rest }) => rest);
                  }}
                  onDrawingChange={setDrawing}
                  error={errors.signature}
                />
              </Card>
            </View>
          )}

          <View style={styles.footer}>
            {isSign ? (
              <Button title="Enviar fichas" onPress={submit} loading={sending} />
            ) : (
              <Button title="Continuar" onPress={next} />
            )}
            {step > 0 && <Button title="Voltar" variant="outline" onPress={() => goTo(step - 1)} />}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
  progress: { flexDirection: 'row', gap: Spacing.sm },
  bar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: Colors.border },
  intro: { fontSize: 14, lineHeight: 20, color: Colors.textSecondary },
  footer: { gap: Spacing.md, marginTop: Spacing.sm, marginBottom: Spacing.xxl },
  doneActions: { alignSelf: 'stretch', gap: Spacing.md },
  doneTitle: { fontSize: 22, fontWeight: '800', color: Colors.navy },
  doneText: { fontSize: 15, lineHeight: 22, textAlign: 'center', color: Colors.textSecondary, marginBottom: Spacing.lg },
});
