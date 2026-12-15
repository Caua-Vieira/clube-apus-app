import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cores, Espaco } from '@/constants/tema';

/** Faixa azul-marinho do topo das telas, com sobretítulo amarelo. */
export function Cabecalho({
  sobretitulo,
  titulo,
  comLogo = false,
  children,
}: {
  sobretitulo: string;
  titulo: string;
  /** Mostra o escudo do clube ao lado do título. */
  comLogo?: boolean;
  children?: ReactNode;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[estilos.faixa, { paddingTop: top + Espaco.lg }]}>
      <View style={estilos.linha}>
        {comLogo && (
          <Image
            source={require('../../assets/images/logo-apus.png')}
            style={estilos.logo}
            accessibilityLabel="Escudo do Clube APUS"
          />
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={estilos.sobretitulo}>{sobretitulo}</Text>
          <Text style={estilos.titulo}>{titulo}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  faixa: { backgroundColor: Cores.marinho, paddingHorizontal: Espaco.xl, paddingBottom: Espaco.xl, gap: 2 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  logo: { width: 48, height: 48, borderRadius: 12 },
  sobretitulo: { color: Cores.amarelo, fontWeight: '700', fontSize: 11, letterSpacing: 2 },
  titulo: { color: Cores.textoClaro, fontWeight: '700', fontSize: 22 },
});
