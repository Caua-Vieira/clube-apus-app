import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TIPO_EVENTO_ROTULO, type Evento } from '@apus/shared';

import { Cartao, Estado, Titulo } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';
import { useBusca } from '@/hooks/use-busca';
import { dataHora } from '@/lib/datas';

export default function DetalheEvento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dados: evento, erro, carregando } = useBusca<Evento>(`/eventos/${id}`);
  const { top } = useSafeAreaInsets();

  return (
    <ScrollView style={{ backgroundColor: Cores.papel }}>
      <View style={[estilos.topo, { paddingTop: top + Espaco.md }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={estilos.voltar}>
          <Ionicons name="chevron-back" size={22} color={Cores.textoClaro} />
        </Pressable>
        {evento && (
          <>
            <Text style={estilos.tipo}>{TIPO_EVENTO_ROTULO[evento.tipo].toUpperCase()}</Text>
            <Text style={estilos.titulo}>{evento.titulo}</Text>
            <Linha icone="calendar-outline" texto={`${dataHora(evento.inicio)}${evento.fim ? ` até ${dataHora(evento.fim)}` : ''}`} />
            {evento.local && <Linha icone="location-outline" texto={evento.local} />}
          </>
        )}
      </View>

      <View style={estilos.conteudo}>
        <Estado carregando={carregando} erro={erro} />
        {evento?.descricao && (
          <Cartao>
            <Text style={estilos.descricao}>{evento.descricao}</Text>
          </Cartao>
        )}
        {evento && evento.anexos.length > 0 && (
          <>
            <Titulo>Documentos do evento</Titulo>
            {evento.anexos.map((anexo) => (
              <Pressable key={anexo.id} accessibilityRole="link" onPress={() => Linking.openURL(anexo.url)}>
                <Cartao style={estilos.anexo}>
                  <Ionicons name="document-text-outline" size={22} color={Cores.vermelho} />
                  <Text style={{ flex: 1, fontWeight: '600', color: Cores.texto }}>{anexo.nome}</Text>
                  <Ionicons name="download-outline" size={20} color={Cores.azul} />
                </Cartao>
              </Pressable>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );
}

function Linha({ icone, texto }: { icone: keyof typeof Ionicons.glyphMap; texto: string }) {
  return (
    <View style={estilos.linha}>
      <Ionicons name={icone} size={18} color={Cores.amarelo} />
      <Text style={estilos.linhaTexto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  topo: { backgroundColor: Cores.marinho, paddingHorizontal: Espaco.xl, paddingBottom: Espaco.xxl, gap: Espaco.sm },
  voltar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Cores.marinho2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Espaco.sm,
  },
  tipo: { color: Cores.amarelo, fontWeight: '800', fontSize: 11, letterSpacing: 1.6 },
  titulo: { color: Cores.textoClaro, fontWeight: '800', fontSize: 26 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  linhaTexto: { color: Cores.textoClaroSuave, fontSize: 14, flexShrink: 1 },
  conteudo: { padding: Espaco.xl, gap: Espaco.md },
  descricao: { fontSize: 15, lineHeight: 22, color: Cores.textoSecundario },
  anexo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
});
