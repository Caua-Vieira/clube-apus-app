import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Cabecalho } from '@/components/cabecalho';
import { Botao, Cartao, Estado, Titulo } from '@/components/ui';
import { Cores, Espaco } from '@/constants/tema';
import { useBusca } from '@/hooks/use-busca';
import { useSessao } from '@/lib/sessao';

/**
 * Painel da direção. Neste esqueleto ele mostra quem está logado e o código do clube.
 * Criar aviso e criar evento entram nas próximas branches.
 */
export default function PainelDirecao() {
  const { sessao, sair } = useSessao();
  const codigo = useBusca<{ codigo: string | null }>('/clube/codigo');

  return (
    <ScrollView style={{ backgroundColor: Cores.papel }}>
      <Cabecalho comLogo sobretitulo="PAINEL DA DIREÇÃO" titulo={`Olá, ${sessao?.usuario?.nome ?? 'direção'}`} />
      <View style={estilos.conteudo}>
        <Cartao>
          <Titulo>Código do clube</Titulo>
          <Estado carregando={codigo.carregando} erro={codigo.erro} />
          {codigo.dados && (
            <Text style={estilos.codigo}>{codigo.dados.codigo ?? 'Ainda não definido'}</Text>
          )}
          <Text style={estilos.ajuda}>Divulgue este código aos pais para eles entrarem no app.</Text>
        </Cartao>
        <Botao titulo="Voltar ao app" onPress={() => router.back()} />
        <Botao titulo="Sair da conta" variante="contorno" onPress={sair} />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: Espaco.xl, gap: Espaco.md },
  codigo: { fontSize: 28, fontWeight: '800', letterSpacing: 3, color: Cores.marinho, marginTop: Espaco.sm },
  ajuda: { fontSize: 13, color: Cores.textoApagado, marginTop: Espaco.sm },
});
