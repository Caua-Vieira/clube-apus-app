import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cores, Espaco } from '@/constants/tema';

/** Faixa azul-marinho do topo das telas, com sobretítulo amarelo. */
export function Cabecalho({ sobretitulo, titulo, children }: { sobretitulo: string; titulo: string; children?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[estilos.faixa, { paddingTop: top + Espaco.lg }]}>
      <Text style={estilos.sobretitulo}>{sobretitulo}</Text>
      <Text style={estilos.titulo}>{titulo}</Text>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  faixa: { backgroundColor: Cores.marinho, paddingHorizontal: Espaco.xl, paddingBottom: Espaco.xl, gap: 2 },
  sobretitulo: { color: Cores.amarelo, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  titulo: { color: Cores.textoClaro, fontWeight: '700', fontSize: 22 },
});
