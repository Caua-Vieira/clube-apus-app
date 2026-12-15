import { Link } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Aviso, Evento } from '@apus/shared';

import { Cabecalho } from '@/components/cabecalho';
import { Cartao, Estado, Titulo } from '@/components/ui';
import { Cores, Espaco, Raio } from '@/constants/tema';
import { useBusca } from '@/hooks/use-busca';
import { dataHora, diasAte, relativo } from '@/lib/datas';
import { useSessao } from '@/lib/sessao';

export default function Inicio() {
  const { sessao } = useSessao();
  const eventos = useBusca<Evento[]>('/eventos');
  const avisos = useBusca<Aviso[]>('/avisos');
  const proximo = eventos.dados?.[0];

  const atualizar = () => {
    void eventos.recarregar();
    void avisos.recarregar();
  };

  return (
    <ScrollView
      style={{ backgroundColor: Cores.papel }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={atualizar} />}>
      <Cabecalho comLogo sobretitulo="CLUBE APUS" titulo="Olá, família!">
        {sessao?.perfil === 'direcao' && (
          <Link href="/direcao" style={estilos.linkDirecao}>
            Abrir painel da direção ›
          </Link>
        )}
      </Cabecalho>

      <View style={estilos.conteudo}>
        {proximo && (
          <Link href={{ pathname: '/evento/[id]', params: { id: proximo.id } }} asChild>
            <Pressable accessibilityRole="link" style={estilos.destaque}>
              <Text style={estilos.destaqueRotulo}>PRÓXIMO EVENTO</Text>
              <Text style={estilos.destaqueTitulo}>{proximo.titulo}</Text>
              <Text style={estilos.destaqueInfo}>
                {[dataHora(proximo.inicio), proximo.local].filter(Boolean).join(' · ')}
              </Text>
              <Text style={estilos.destaqueContagem}>
                {diasAte(proximo.inicio) <= 0 ? 'É hoje!' : `Faltam ${diasAte(proximo.inicio)} dias`}
              </Text>
            </Pressable>
          </Link>
        )}

        <Titulo>Avisos do clube</Titulo>
        <Estado
          carregando={avisos.carregando && !avisos.dados}
          erro={avisos.erro}
          vazio={avisos.dados?.length === 0 ? 'Nenhum aviso por enquanto.' : undefined}
        />
        {avisos.dados?.map((aviso) => (
          <Cartao key={aviso.id} style={aviso.prioridade === 'importante' ? estilos.importante : undefined}>
            <Text style={estilos.avisoTitulo}>{aviso.titulo}</Text>
            <Text style={estilos.avisoTexto}>{aviso.mensagem}</Text>
            <Text style={estilos.avisoMeta}>
              {aviso.autor} · {relativo(aviso.criadoEm)}
            </Text>
          </Cartao>
        ))}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: Espaco.xl, gap: Espaco.md },
  linkDirecao: { color: Cores.amarelo, fontWeight: '700', marginTop: Espaco.sm, paddingVertical: Espaco.xs },
  destaque: { backgroundColor: Cores.amarelo, borderRadius: Raio.lg, padding: Espaco.lg, gap: 6, marginBottom: Espaco.sm },
  destaqueRotulo: { fontSize: 11, fontWeight: '800', letterSpacing: 1.8, color: Cores.marinho },
  destaqueTitulo: { fontSize: 22, fontWeight: '800', color: Cores.marinho },
  destaqueInfo: { fontSize: 14, color: Cores.marinho },
  destaqueContagem: {
    alignSelf: 'flex-start',
    backgroundColor: Cores.marinho,
    color: Cores.textoClaro,
    fontSize: 12,
    fontWeight: '700',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'hidden',
    marginTop: 4,
  },
  importante: { borderColor: Cores.vermelho, borderLeftWidth: 1 },
  avisoTitulo: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  avisoTexto: { fontSize: 14, color: Cores.textoSecundario, marginTop: 4, lineHeight: 20 },
  avisoMeta: { fontSize: 12, color: Cores.textoApagado, marginTop: 8 },
});
