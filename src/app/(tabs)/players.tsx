import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, ErrorBox, Loading, Segmented, Stepper } from '@/components/ui';
import { POS_LABEL } from '@/lib/labels';
import { useSettings, type PickedPlayer } from '@/lib/settings';
import { colors, fmtPrice, fmtXp, space } from '@/lib/theme';
import type { PlayerRow, Position } from '@/lib/types';

const POSITIONS: { label: string; value: '' | Position }[] = [
  { label: 'Alla', value: '' }, { label: 'MV', value: 'GK' }, { label: 'FÖR', value: 'DEF' }, { label: 'MIT', value: 'MID' }, { label: 'ANF', value: 'FWD' },
];
const PRICES = [{ label: 'Alla', value: 0 }, { label: '≤ 5,0', value: 50 }, { label: '≤ 6,5', value: 65 }, { label: '≤ 8,0', value: 80 }];

export default function Players() {
  const { settings, api } = useSettings();
  const [position, setPosition] = useState<'' | Position>('');
  const [maxPrice, setMaxPrice] = useState(0);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const horizon = settings.prefs.horizon;
  const list = useQuery({
    queryKey: ['players', settings.apiUrl, position, maxPrice, q.trim(), horizon],
    queryFn: () => api.players({ position: position || undefined, maxPrice: maxPrice || undefined, q: q.trim() || undefined, horizon, limit: 60 }),
    placeholderData: (prev) => prev,
  });

  return (
    <View style={{ flex: 1 }}>
      <View style={s.filters}>
        <TextInput value={q} onChangeText={setQ} placeholder="Sök spelare" accessibilityLabel="Sök spelare" style={s.search} autoCorrect={false} />
        <Segmented options={POSITIONS} value={position} onChange={setPosition} />
        <Segmented options={PRICES} value={maxPrice} onChange={setMaxPrice} />
        <Text style={s.hint}>Sorterat på förväntade poäng de kommande {horizon} omgångarna. Tryck på en spelare för att låsa, utesluta eller justera.</Text>
      </View>
      {list.error ? <View style={{ padding: space.lg }}><ErrorBox error={list.error} onRetry={() => list.refetch()} /></View> : null}
      {list.isPending ? <Loading /> : (
        <FlatList
          data={list.data ?? []}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={{ paddingBottom: space.xl * 2 }}
          renderItem={({ item }) => <Row p={item} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} />}
          ListEmptyComponent={<Text style={[s.hint, { padding: space.lg }]}>Inga spelare matchar.</Text>}
        />
      )}
    </View>
  );
}

function Row({ p, open, onToggle }: { p: PlayerRow; open: boolean; onToggle: () => void }) {
  const { settings, updatePrefs } = useSettings();
  const prefs = settings.prefs;
  const picked: PickedPlayer = { id: p.id, name: p.name, team: p.team, position: p.position };
  const locked = prefs.locked.some((x) => x.id === p.id);
  const banned = prefs.banned.some((x) => x.id === p.id);
  const factor = prefs.beliefs[String(p.id)]?.factor ?? 1;
  const setFactor = (pct: number) => {
    const rest = Object.fromEntries(Object.entries(prefs.beliefs).filter(([k]) => k !== String(p.id)));
    updatePrefs({ beliefs: pct === 0 ? rest : { ...rest, [String(p.id)]: { player: picked, factor: 1 + pct / 100 } } });
  };
  const pct = Math.round((factor - 1) * 100);

  return (
    <View style={[s.row, open && { backgroundColor: '#fff' }]}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityLabel={`${p.name}, visa val`} style={s.rowMain}>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>
            {p.name} <Text style={s.meta}>{p.team} · {POS_LABEL[p.position]} · {fmtPrice(p.price)}</Text>
          </Text>
          <Text style={s.meta}>
            Ägd av {p.selected_by_percent} % · form {p.form}
            {locked ? ' · låst' : ''}{banned ? ' · utesluten' : ''}{pct ? ` · ${pct > 0 ? '+' : ''}${pct} %` : ''}
          </Text>
          {p.status !== 'a' && p.news ? <Text style={s.news}>{p.news}</Text> : null}
        </View>
        <Text style={s.xp}>{fmtXp(p.xp_total)}</Text>
      </Pressable>
      {open ? (
        <View style={s.actions}>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Button small kind={locked ? 'primary' : 'ghost'} title={locked ? 'Låst ✓' : 'Lås in'}
                onPress={() => updatePrefs({ locked: locked ? prefs.locked.filter((x) => x.id !== p.id) : [...prefs.locked, picked], banned: prefs.banned.filter((x) => x.id !== p.id) })} />
            </View>
            <View style={{ flex: 1 }}>
              <Button small kind={banned ? 'danger' : 'ghost'} title={banned ? 'Utesluten ✓' : 'Uteslut'}
                onPress={() => updatePrefs({ banned: banned ? prefs.banned.filter((x) => x.id !== p.id) : [...prefs.banned, picked], locked: prefs.locked.filter((x) => x.id !== p.id) })} />
            </View>
          </View>
          <Text style={[s.meta, { marginTop: space.md, marginBottom: space.xs }]}>Din tro jämfört med modellen</Text>
          <Stepper value={pct / 10} min={-5} max={10} onChange={(v) => setFactor(v * 10)} format={(v) => `${v > 0 ? '+' : ''}${v * 10} %`} />
          <Text style={[s.meta, { marginTop: space.sm }]}>
            Per omgång: {p.projections.map((x) => `GW${x.event} ${fmtXp(x.xp)}`).join(' · ')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  filters: { padding: space.lg, gap: space.sm, borderBottomWidth: 1, borderColor: colors.rule, backgroundColor: colors.bg },
  search: { borderWidth: 1, borderColor: colors.rule, borderRadius: 8, minHeight: 44, paddingHorizontal: space.md, fontSize: 16, backgroundColor: '#fff' },
  hint: { fontSize: 13, color: colors.mute },
  row: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, paddingHorizontal: space.lg },
  rowMain: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingVertical: space.sm },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 13, color: colors.mute, fontWeight: '400' },
  news: { fontSize: 13, color: colors.danger },
  xp: { fontSize: 18, fontWeight: '800', color: colors.pitch, marginLeft: space.md },
  actions: { paddingBottom: space.md },
});
