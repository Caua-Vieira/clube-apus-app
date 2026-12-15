import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Cabecalho } from '@/components/cabecalho';
import { Cartao, Titulo } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';

/**
 * Por enquanto o conteúdo é fixo. Numa próxima etapa ele pode vir da API,
 * para a direção atualizar sem publicar uma versão nova do app.
 */
export default function Sobre() {
  return (
    <ScrollView style={{ backgroundColor: Cores.papel }}>
      <Cabecalho comLogo sobretitulo="SOBRE O CLUBE" titulo="Clube APUS">
        <Text style={estilos.sub}>São Roque/SP · Sempre Desbravador</Text>
      </Cabecalho>
      <View style={estilos.conteudo}>
        <Cartao>
          <Titulo>Nossa história</Titulo>
          <Text style={estilos.texto}>[Ano de fundação, como o clube nasceu e o que o nome APUS significa.]</Text>
        </Cartao>
        <Cartao>
          <Titulo>Nosso último ano</Titulo>
          <Text style={estilos.texto}>[Destaques do ano: Campori, arrecadações, Prêmio APUS...]</Text>
        </Cartao>
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  sub: { color: Cores.textoClaroSuave, fontSize: 13, marginTop: 2 },
  conteudo: { padding: Espaco.xl, gap: Espaco.md },
  texto: { fontSize: 14, lineHeight: 21, color: Cores.textoSecundario, marginTop: Espaco.sm },
});
