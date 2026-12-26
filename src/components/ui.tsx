import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, space } from '@/lib/theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={s.title}>{children}</Text>;
}

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <View style={{ marginBottom: space.sm }}>
      <Text style={s.label}>{children}</Text>
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Button({ title, onPress, disabled, kind = 'primary', small }: {
  title: string; onPress: () => void; disabled?: boolean; kind?: 'primary' | 'ghost' | 'danger'; small?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, small && s.btnSmall, kind === 'ghost' && s.btnGhost, kind === 'danger' && s.btnDanger, (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={[s.btnText, small && { fontSize: 14 }, kind === 'ghost' && { color: colors.pitch }]}>{title}</Text>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min, max, format = String }: {
  value: number; onChange: (v: number) => void; min: number; max: number; format?: (v: number) => string;
}) {
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel="Minska" style={s.stepBtn} onPress={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
        <Text style={[s.stepSign, value <= min && { opacity: 0.3 }]}>−</Text>
      </Pressable>
      <Text style={s.stepValue}>{format(value)}</Text>
      <Pressable accessibilityLabel="Öka" style={s.stepBtn} onPress={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
        <Text style={[s.stepSign, value >= max && { opacity: 0.3 }]}>+</Text>
      </Pressable>
    </View>
  );
}

export function Segmented<T extends string | number>({ options, value, onChange }: {
  options: { label: string; value: T }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <View style={s.segment}>
      {options.map((o) => (
        <Pressable key={String(o.value)} accessibilityRole="button" accessibilityState={{ selected: o.value === value }}
          onPress={() => onChange(o.value)} style={[s.segItem, o.value === value && s.segOn]}>
          <Text style={[s.segText, o.value === value && s.segTextOn]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Chip({ label, onPress, on, onRemove }: { label: string; onPress?: () => void; on?: boolean; onRemove?: () => void }) {
  return (
    <Pressable onPress={onPress ?? onRemove} accessibilityRole="button" accessibilityState={{ selected: !!on }} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && { color: '#fff' }]}>{label}{onRemove ? '  ×' : ''}</Text>
    </Pressable>
  );
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Card style={{ borderColor: colors.danger }}>
      <Text style={{ color: colors.danger, fontWeight: '600', marginBottom: space.sm }}>
        {error instanceof Error ? error.message : 'Något gick fel.'}
      </Text>
      {onRetry ? <Button small kind="ghost" title="Försök igen" onPress={onRetry} /> : null}
    </Card>
  );
}

export function Loading({ text }: { text?: string }) {
  return (
    <View style={{ padding: space.xl, alignItems: 'center', gap: space.sm }}>
      <ActivityIndicator color={colors.pitch} size="large" />
      {text ? <Text style={{ color: colors.mute }}>{text}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.rule, padding: space.lg, marginBottom: space.md },
  title: { fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: space.sm },
  label: { fontSize: 16, fontWeight: '600', color: colors.ink },
  hint: { fontSize: 13, color: colors.mute, marginTop: 2 },
  btn: { backgroundColor: colors.pitch, borderRadius: 8, minHeight: 48, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 40, paddingHorizontal: space.md },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.pitch },
  btnDanger: { backgroundColor: colors.danger },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.rule, borderRadius: 8, alignSelf: 'flex-start' },
  stepBtn: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontSize: 24, color: colors.pitch, fontWeight: '600' },
  stepValue: { minWidth: 64, textAlign: 'center', fontSize: 17, fontWeight: '700', color: colors.ink },
  segment: { flexDirection: 'row', borderWidth: 1, borderColor: colors.rule, borderRadius: 8, overflow: 'hidden' },
  segItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  segOn: { backgroundColor: colors.pitch },
  segText: { color: colors.ink, fontWeight: '600', fontSize: 14, textAlign: 'center' },
  segTextOn: { color: '#fff' },
  chip: { borderWidth: 1, borderColor: colors.rule, borderRadius: 18, paddingHorizontal: space.md, minHeight: 36, justifyContent: 'center', backgroundColor: colors.card },
  chipOn: { backgroundColor: colors.pitch, borderColor: colors.pitch },
  chipText: { color: colors.ink, fontWeight: '600', fontSize: 14 },
});
