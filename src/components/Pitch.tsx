import { StyleSheet, Text, View } from 'react-native';
import { colors, fmtXp, space } from '@/lib/theme';
import type { PlanPlayer, Position } from '@/lib/types';

const ORDER: Position[] = ['FWD', 'MID', 'DEF', 'GK'];

function Shirt({ p, badge, dim }: { p: PlanPlayer; badge?: 'C' | 'V'; dim?: boolean }) {
  const injured = p.status !== 'a';
  return (
    <View style={[s.player, dim && { opacity: 0.85 }]}>
      <View style={[s.shirt, p.position === 'GK' && { backgroundColor: colors.accent }]}>
        <Text style={s.shirtTeam}>{p.team}</Text>
        {badge ? <View style={[s.badge, badge === 'V' && s.badgeV]}><Text style={[s.badgeText, badge === 'V' && { color: '#fff' }]}>{badge}</Text></View> : null}
        {injured ? <View style={s.flag}><Text style={s.flagText}>!</Text></View> : null}
      </View>
      <Text numberOfLines={1} style={s.name}>{p.name}</Text>
      <Text numberOfLines={1} style={s.opp}>{p.opponents.join(', ') || '–'} · {fmtXp(p.xp)}</Text>
    </View>
  );
}

/** Starting XI on a pitch, forwards at the top, bench below. */
export function Pitch({ xi, bench, captain, vice }: { xi: PlanPlayer[]; bench: PlanPlayer[]; captain: number; vice: number }) {
  return (
    <View>
      <View style={s.pitch}>
        <View style={s.circle} />
        {ORDER.map((pos) => (
          <View key={pos} style={s.row}>
            {xi.filter((p) => p.position === pos).map((p) => (
              <Shirt key={p.id} p={p} badge={p.id === captain ? 'C' : p.id === vice ? 'V' : undefined} />
            ))}
          </View>
        ))}
        <View style={s.box} />
      </View>
      <View style={s.bench}>
        <Text style={s.benchLabel}>Bänk</Text>
        <View style={s.row}>{bench.map((p) => <Shirt key={p.id} p={p} dim />)}</View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  pitch: { backgroundColor: colors.pitch, borderRadius: 10, paddingVertical: space.md, overflow: 'hidden', borderWidth: 2, borderColor: colors.pitchLine },
  circle: { position: 'absolute', top: -50, alignSelf: 'center', width: 120, height: 100, borderRadius: 60, borderWidth: 2, borderColor: colors.pitchLine },
  box: { position: 'absolute', bottom: 0, alignSelf: 'center', width: '46%', height: 56, borderWidth: 2, borderBottomWidth: 0, borderColor: colors.pitchLine },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 4, marginVertical: space.sm, zIndex: 1 },
  player: { width: 80, alignItems: 'center' },
  shirt: { width: 40, height: 36, borderRadius: 6, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  shirtTeam: { fontSize: 11, fontWeight: '700', color: colors.ink },
  badge: { position: 'absolute', top: -7, right: -9, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badgeV: { borderColor: '#fff' },
  badgeText: { color: colors.accent, fontSize: 11, fontWeight: '800' },
  flag: { position: 'absolute', top: -7, left: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
  flagText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  name: { backgroundColor: '#0D2E1A', color: '#fff', fontSize: 13, fontWeight: '600', paddingHorizontal: 4, paddingVertical: 1, borderTopLeftRadius: 4, borderTopRightRadius: 4, width: '100%', textAlign: 'center' },
  opp: { backgroundColor: 'rgba(255,255,255,0.94)', color: colors.ink, fontSize: 11, paddingHorizontal: 2, paddingVertical: 1, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, width: '100%', textAlign: 'center' },
  bench: { backgroundColor: '#174F2B', borderRadius: 10, marginTop: space.sm, paddingVertical: space.sm },
  benchLabel: { color: '#fff', fontWeight: '700', marginLeft: space.md },
});
