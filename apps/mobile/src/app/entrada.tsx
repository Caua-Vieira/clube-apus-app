import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao, Campo } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';
import { useSessao } from '@/lib/sessao';

export default function Entrada() {
  const { entrarComCodigo } = useSessao();
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar() {
    setEnviando(true);
    setErro(null);
    try {
      await entrarComCodigo(codigo);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível entrar');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={estilos.topo}>
          <Image
            source={require('../../assets/images/logo-apus.png')}
            style={estilos.logo}
            accessibilityLabel="Escudo do Clube de Desbravadores APUS"
          />
          <Text style={estilos.sobretitulo}>CLUBE DE DESBRAVADORES</Text>
          <Text style={estilos.nome}>APUS</Text>
          <Text style={estilos.descricao}>
            Avisos, agenda e a ficha de cadastro, tudo no seu celular.
          </Text>
        </View>

        <View style={estilos.form}>
          <Campo
            rotulo="Código do clube"
            placeholder="Peça à direção"
            autoCapitalize="characters"
            autoCorrect={false}
            value={codigo}
            onChangeText={setCodigo}
            onSubmitEditing={entrar}
            returnKeyType="go"
          />
          {erro && <Text style={estilos.erro}>{erro}</Text>}
          <Botao titulo="Entrar no app" onPress={entrar} carregando={enviando} />
          <Link href="/login-direcao" style={estilos.link}>
            Acesso da direção
          </Link>
          <Text style={estilos.lema}>SEMPRE DESBRAVADOR</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.marinho },
  topo: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Espaco.xxl, gap: 6 },
  logo: { width: 140, height: 140, borderRadius: 32, borderWidth: 3, borderColor: Cores.marinhoBorda, marginBottom: 14 },
  sobretitulo: { color: Cores.amarelo, fontWeight: '700', fontSize: 12, letterSpacing: 2.4 },
  nome: { color: Cores.textoClaro, fontWeight: '800', fontSize: 48, letterSpacing: 2 },
  descricao: { color: Cores.textoClaroSuave, fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 6 },
  form: { padding: Espaco.xxl, gap: Espaco.md },
  erro: { color: '#FFB4B4', fontSize: 14 },
  link: { color: Cores.textoClaro, textAlign: 'center', fontSize: 15, fontWeight: '600', padding: Espaco.md },
  lema: { color: Cores.amarelo, textAlign: 'center', fontSize: 11, fontWeight: '700', letterSpacing: 2 },
});
