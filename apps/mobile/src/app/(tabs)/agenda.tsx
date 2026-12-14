import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { TIPO_EVENTO_ROTULO, TipoEvento, type Evento } from '@apus/shared';

import { Cabecalho } from '@/components/cabecalho';
import { ItemEvento } from '@/components/item-evento';
import { Estado } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';
import { useBusca } from '@/hooks/use-busca';

type Filtro = TipoEvento | 'todos';
const FILTROS: Filtro[] = ['todos', ...TipoEvento.options];

export default function Agenda() {
  const { dados, erro, carregando, recarregar } = useBusca<Evento[]>('/eventos');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const lista = (dados ?? []).filter((e) => filtro === 'todos' || e.tipo === filtro);

  return (
    <View style={{ flex: 1, backgroundColor: Cores.papel }}>
      <Cabecalho sobretitulo="AGENDA DO CLUBE" titulo="Próximos eventos">
        <View style={estilos.filtros}>
          {FILTROS.map((f) => {
            const ativo = f === filtro;
            return (
              <Pressable
                key={f}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                onPress={() => setFiltro(f)}
                style={[estilos.filtro, ativo && estilos.filtroAtivo]}>
                <Text style={[estilos.filtroTexto, ativo && { color: Cores.marinho }]}>
                  {f === 'todos' ? 'Todos' : TIPO_EVENTO_ROTULO[f]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Cabecalho>
      <FlatList
        data={lista}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <ItemEvento evento={item} />}
        contentContainerStyle={{ padding: Espaco.xl, gap: Espaco.md }}
        refreshing={carregando && !!dados}
        onRefresh={recarregar}
        ListEmptyComponent={
          <Estado carregando={carregando && !dados} erro={erro} vazio="Nenhum evento marcado." />
        }
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm, marginTop: Espaco.md },
  filtro: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Cores.marinhoBorda,
    justifyContent: 'center',
  },
  filtroAtivo: { backgroundColor: Cores.amarelo, borderColor: Cores.amarelo },
  filtroTexto: { color: Cores.textoClaroSuave, fontWeight: '600', fontSize: 13 },
});
