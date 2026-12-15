import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ContactInputSchema, type Contact } from '@apus/shared';

import { Header } from '@/components/header';
import { AvatarInput } from '@/components/photo-input';
import { Button, Field, Status } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { fieldErrors } from '@/lib/form';
import { formatPhone, maskPhone } from '@/lib/whatsapp';

export default function ContactForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [photoId, setPhotoId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api<Contact>(`/contacts/${id}`)
      .then((c) => {
        setName(c.name);
        setPosition(c.position);
        setWhatsapp(formatPhone(c.whatsapp));
        setPhotoId(c.photoId);
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, [id]);

  async function save() {
    const parsed = ContactInputSchema.safeParse({ name, position, whatsapp, photoId });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api(editing ? `/contacts/${id}` : '/contacts', { method: editing ? 'PUT' : 'POST', body: parsed.data });
      router.back();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e instanceof Error ? e.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: Colors.paper }} keyboardShouldPersistTaps="handled">
        <Header withBack overline="PAINEL DA DIREÇÃO" title={editing ? 'Editar contato' : 'Novo contato'} />
        <View style={styles.content}>
          <Status loading={loading} error={loadError} />
          {!loading && !loadError && (
            <>
              <AvatarInput name={name} photoId={photoId} onChange={setPhotoId} />
              <Field
                tone="onLight"
                label="Nome"
                placeholder="Ex.: Cauã"
                value={name}
                onChangeText={setName}
                error={errors.name}
                maxLength={60}
              />
              <Field
                tone="onLight"
                label="Cargo"
                placeholder="Ex.: Diretor"
                value={position}
                onChangeText={setPosition}
                error={errors.position}
                maxLength={60}
              />
              <Field
                tone="onLight"
                label="WhatsApp"
                placeholder="(15) 99999-8888"
                keyboardType="phone-pad"
                value={whatsapp}
                onChangeText={(t) => setWhatsapp(maskPhone(t))}
                error={errors.whatsapp}
              />
              <Button title={editing ? 'Salvar alterações' : 'Adicionar contato'} onPress={save} loading={saving} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.xl, gap: Spacing.lg },
});
