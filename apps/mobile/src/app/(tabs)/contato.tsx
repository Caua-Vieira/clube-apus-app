import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Cabecalho } from '@/components/cabecalho';
import { Titulo } from '@/components/ui';
import { CONTATOS } from '@/constants/clube';
import { Cores, Espaco, Raio } from '@/constants/tema';

function abrir(url: string) {
  if (!url) {
    Alert.alert('Contato ainda não configurado', 'A direção ainda vai cadastrar este número.');
    return;
  }
  Linking.openURL(url).catch(() => Alert.alert('Não foi possível abrir o WhatsApp'));
}

export default function Contato() {
  return (
    <ScrollView style={{ backgroundColor: Cores.papel }}>
      <Cabecalho sobretitulo="FALE COM O CLUBE" titulo="Contato" />
      <View style={estilos.conteudo}>
        <Pressable accessibilityRole="link" onPress={() => abrir(CONTATOS.grupoDosPais)} style={estilos.grupo}>
          <Ionicons name="people-outline" size={26} color="#FFFFFF" />
          <View style={{ flex: 1 }}>
            <Text style={estilos.grupoTitulo}>Grupo dos pais</Text>
            <Text style={estilos.grupoSub}>Avisos gerais e dúvidas</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#FFFFFF" />
        </Pressable>

        <Titulo>Diretoria</Titulo>
        {CONTATOS.diretoria.map((pessoa) => (
          <View key={pessoa.nome} style={estilos.pessoa}>
            <View style={estilos.inicial}>
              <Text style={estilos.inicialTexto}>{pessoa.nome[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.nome}>{pessoa.nome}</Text>
              <Text style={estilos.cargo}>{pessoa.cargo}</Text>
            </View>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Conversar com ${pessoa.nome} no WhatsApp`}
              onPress={() => abrir(pessoa.whatsapp ? `https://wa.me/${pessoa.whatsapp}` : '')}
              style={estilos.conversar}>
              <Ionicons name="logo-whatsapp" size={16} color={Cores.verde} />
              <Text style={estilos.conversarTexto}>Conversar</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: Espaco.xl, gap: Espaco.md },
  grupo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.verde,
    borderRadius: Raio.lg,
    padding: Espaco.lg,
    marginBottom: Espaco.sm,
  },
  grupoTitulo: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  grupoSub: { color: '#E6F4EC', fontSize: 13 },
  pessoa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.cartao,
    borderColor: Cores.borda,
    borderWidth: 1,
    borderRadius: Raio.md,
    padding: Espaco.md,
  },
  inicial: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Cores.marinho,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inicialTexto: { color: Cores.amarelo, fontWeight: '800', fontSize: 16 },
  nome: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  cargo: { fontSize: 12, color: Cores.textoApagado },
  conversar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: Raio.sm,
    backgroundColor: '#E6F4EC',
  },
  conversarTexto: { color: '#14683F', fontWeight: '700', fontSize: 13 },
});
