import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TIPO_EVENTO_ROTULO, type Evento, type TipoEvento } from '@apus/shared';

import { Cores, Espaco, Raio } from '@/constants/tema';
import { dataHora, diaDaSemana, diaDoMes } from '@/lib/datas';

const COR_TIPO: Record<TipoEvento, { texto: string; fundo: string }> = {
  reuniao: { texto: Cores.azul, fundo: Cores.cartaoSuave },
  evento: { texto: Cores.vermelho, fundo: '#FBEAEA' },
  acampamento: { texto: Cores.dourado, fundo: '#FFF6DB' },
};

export function ItemEvento({ evento }: { evento: Evento }) {
  const cor = COR_TIPO[evento.tipo];
  return (
    <Link href={{ pathname: '/evento/[id]', params: { id: evento.id } }} asChild>
      <Pressable accessibilityRole="link" style={estilos.item}>
        <View style={[estilos.data, { backgroundColor: cor.fundo }]}>
          <Text style={[estilos.semana, { color: cor.texto }]}>{diaDaSemana(evento.inicio)}</Text>
          <Text style={[estilos.dia, { color: cor.texto }]}>{diaDoMes(evento.inicio)}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[estilos.tipo, { color: cor.texto }]}>{TIPO_EVENTO_ROTULO[evento.tipo]}</Text>
          <Text style={estilos.titulo}>{evento.titulo}</Text>
          <Text style={estilos.info}>
            {[evento.local, dataHora(evento.inicio)].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const estilos = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.lg,
    backgroundColor: Cores.cartao,
    borderColor: Cores.borda,
    borderWidth: 1,
    borderRadius: Raio.lg,
    padding: Espaco.md,
  },
  data: { width: 56, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  semana: { fontSize: 11, fontWeight: '700' },
  dia: { fontSize: 22, fontWeight: '800' },
  tipo: { fontSize: 11, fontWeight: '700' },
  titulo: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  info: { fontSize: 12, color: Cores.textoApagado },
});
