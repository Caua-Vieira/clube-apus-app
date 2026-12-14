import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao, Campo } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';
import { useSessao } from '@/lib/sessao';

export default function LoginDirecao() {
  const { entrarDirecao } = useSessao();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar() {
    setEnviando(true);
    setErro(null);
    try {
      await entrarDirecao(email, senha);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível entrar');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={estilos.conteudo}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={estilos.voltar}>
          <Text style={estilos.voltarTexto}>‹ Voltar</Text>
        </Pressable>
        <View style={{ gap: 4 }}>
          <Text style={estilos.sobretitulo}>PAINEL DA DIREÇÃO</Text>
          <Text style={estilos.titulo}>Entrar</Text>
        </View>
        <Campo
          rotulo="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <Campo
          rotulo="Senha"
          secureTextEntry
          autoComplete="current-password"
          value={senha}
          onChangeText={setSenha}
          onSubmitEditing={entrar}
        />
        {erro && <Text style={estilos.erro}>{erro}</Text>}
        <Botao titulo="Entrar" onPress={entrar} carregando={enviando} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.marinho },
  conteudo: { flex: 1, padding: Espaco.xxl, gap: Espaco.lg },
  voltar: { alignSelf: 'flex-start', paddingVertical: Espaco.sm, minHeight: 44, justifyContent: 'center' },
  voltarTexto: { color: Cores.textoClaro, fontSize: 16, fontWeight: '600' },
  sobretitulo: { color: Cores.amarelo, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  titulo: { color: Cores.textoClaro, fontWeight: '700', fontSize: 28 },
  erro: { color: '#FFB4B4', fontSize: 14 },
});
