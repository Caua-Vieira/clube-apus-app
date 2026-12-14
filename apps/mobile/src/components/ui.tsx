import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { Cores, Espaco, Raio } from '@/constants/tema';

export function Cartao({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[estilos.cartao, style]}>{children}</View>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <Text style={estilos.titulo}>{children}</Text>;
}

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  carregando = false,
}: {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'contorno';
  carregando?: boolean;
}) {
  const primario = variante === 'primario';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={carregando}
      style={({ pressed }) => [
        estilos.botao,
        primario ? estilos.botaoPrimario : estilos.botaoContorno,
        pressed && { opacity: 0.8 },
      ]}>
      {carregando ? (
        <ActivityIndicator color={primario ? Cores.marinho : Cores.textoClaro} />
      ) : (
        <Text style={[estilos.botaoTexto, { color: primario ? Cores.marinho : Cores.textoClaro }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

export function Campo({ rotulo, ...props }: TextInputProps & { rotulo: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput placeholderTextColor={Cores.textoApagado} style={estilos.campo} {...props} />
    </View>
  );
}

export function Estado({ carregando, erro, vazio }: { carregando: boolean; erro: string | null; vazio?: string }) {
  if (carregando) return <ActivityIndicator color={Cores.azul} style={{ marginTop: Espaco.xl }} />;
  if (erro) return <Text style={[estilos.aviso, { color: Cores.vermelho }]}>{erro}</Text>;
  if (vazio) return <Text style={estilos.aviso}>{vazio}</Text>;
  return null;
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: Cores.cartao,
    borderColor: Cores.borda,
    borderWidth: 1,
    borderRadius: Raio.md,
    padding: Espaco.lg,
  },
  titulo: { fontSize: 17, fontWeight: '700', color: Cores.texto },
  botao: { height: 54, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center' },
  botaoPrimario: { backgroundColor: Cores.amarelo },
  botaoContorno: { borderWidth: 2, borderColor: Cores.marinhoBorda },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  rotulo: { fontSize: 13, fontWeight: '600', color: Cores.textoClaroSuave },
  campo: {
    height: 52,
    borderRadius: Raio.sm,
    backgroundColor: Cores.cartao,
    paddingHorizontal: Espaco.lg,
    fontSize: 16,
    color: Cores.texto,
  },
  aviso: { textAlign: 'center', color: Cores.textoApagado, marginTop: Espaco.xl },
});
