import { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SIGNATURE_HEIGHT, SIGNATURE_WIDTH, type Signature, type SignatureStroke } from '@apus/shared';

import { Colors, Radius, Spacing } from '@/constants/theme';

const MIN_DISTANCE = 2; // em pontos do quadro 1000 x 300; evita milhares de pontos parados

function toPath(stroke: SignatureStroke): string {
  if (stroke.length === 1) return `M ${stroke[0][0]} ${stroke[0][1]} l 0.1 0`;
  return stroke.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
}

// Quadro para assinar com o dedo. Guarda os traços em coordenadas 1000 x 300,
// então a assinatura sai igual em qualquer tamanho de tela.
export function SignaturePad({
  value,
  onChange,
  onDrawingChange,
  error,
}: {
  value: Signature;
  onChange: (signature: Signature) => void;
  // Avisa quando o dedo está desenhando, para a tela parar de rolar.
  onDrawingChange?: (drawing: boolean) => void;
  error?: string;
}) {
  const [width, setWidth] = useState(0);
  const [live, setLive] = useState<SignatureStroke | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const widthRef = useRef(0);
  widthRef.current = width;
  const liveRef = useRef<SignatureStroke | null>(null);

  const responder = useMemo(() => {
    const point = (x: number, y: number): [number, number] => {
      const scale = SIGNATURE_WIDTH / (widthRef.current || SIGNATURE_WIDTH);
      return [
        Math.max(0, Math.min(SIGNATURE_WIDTH, Math.round(x * scale))),
        Math.max(0, Math.min(SIGNATURE_HEIGHT, Math.round(y * scale))),
      ];
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        onDrawingChange?.(true);
        liveRef.current = [point(e.nativeEvent.locationX, e.nativeEvent.locationY)];
        setLive(liveRef.current);
      },
      onPanResponderMove: (e) => {
        const stroke = liveRef.current;
        if (!stroke) return;
        const next = point(e.nativeEvent.locationX, e.nativeEvent.locationY);
        const last = stroke[stroke.length - 1];
        if (Math.hypot(next[0] - last[0], next[1] - last[1]) < MIN_DISTANCE || stroke.length >= 600) return;
        liveRef.current = [...stroke, next];
        setLive(liveRef.current);
      },
      onPanResponderRelease: () => {
        const stroke = liveRef.current;
        liveRef.current = null;
        setLive(null);
        onDrawingChange?.(false);
        if (stroke && valueRef.current.length < 80) onChange([...valueRef.current, stroke]);
      },
      onPanResponderTerminate: () => {
        liveRef.current = null;
        setLive(null);
        onDrawingChange?.(false);
      },
    });
    // O responder lê tudo por refs; criar uma vez basta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const strokes = live ? [...value, live] : value;

  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>Assinatura do responsável</Text>
      <View
        style={[styles.pad, !!error && { borderColor: Colors.red }]}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        {...responder.panHandlers}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${SIGNATURE_WIDTH} ${SIGNATURE_HEIGHT}`}
          preserveAspectRatio="none"
          pointerEvents="none">
          {strokes.map((stroke, i) => (
            <Path
              key={i}
              d={toPath(stroke)}
              stroke={Colors.navy}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
        {strokes.length === 0 && (
          <Text style={styles.placeholder} pointerEvents="none">
            Assine aqui com o dedo
          </Text>
        )}
      </View>
      <View style={styles.footer}>
        {error ? <Text style={styles.error}>{error}</Text> : <View />}
        <Pressable accessibilityRole="button" onPress={() => onChange([])} hitSlop={8} disabled={value.length === 0}>
          <Text style={[styles.clear, value.length === 0 && { opacity: 0.4 }]}>Limpar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  pad: {
    aspectRatio: SIGNATURE_WIDTH / SIGNATURE_HEIGHT,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: { position: 'absolute', color: Colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  error: { color: Colors.red, fontSize: 13 },
  clear: { color: Colors.blue, fontWeight: '700', fontSize: 14, paddingVertical: Spacing.xs },
});
