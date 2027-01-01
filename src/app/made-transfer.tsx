import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ErrorBox, Loading } from '@/components/ui';
import { POS_LABEL, POS_ORDER } from '@/lib/labels';
import { useSettings, type PickedPlayer } from '@/lib/settings';
import { colors, fmtPrice, fmtXp, space } from '@/lib/theme';
import { useEntry, useMeta } from '@/lib/useEntry';
import type { PlayerRow } from '@/lib/types';

const pick = (p: PlayerRow): PickedPlayer => ({ id: p.id, name: p.name, team: p.team, position: p.position });

/** Adds a transfer made in the FPL app: first the player sold, then the one bought. */
export default function MadeTransferScreen() {
  const { settings, api, updatePrefs } = useSettings();
  const meta = useMeta();
  const entry = useEntry();
  const [out, setOut] = useState<PlayerRow | null>(null);
  const [q, setQ] = useState('');
  const horizon = settings.prefs.horizon;
  const ids = entry.data?.players.map((p) => p.id) ?? [];
  const squad = useQuery({
    queryKey: ['players-by-id', settings.apiUrl, ids.join(','), horizon],
    queryFn: () => api.players({ ids, horizon, limit: 15 }),
    enabled: ids.length > 0,
  });
  const candidates = useQuery({
    queryKey: ['players', settings.apiUrl, out?.position, q.trim(), horizon],
    queryFn: () => api.players({ position: out!.position, q: q.trim() || undefined, horizon, limit: 60 }),
    enabled: !!out,
    placeholderData: (prev) => prev,
  });
  const next = meta.data?.nextEvent;
  const sellOf = new Map(entry.data?.players.map((p) => [p.id, p.sellingPrice]));
  const bank = entry.data?.bank ?? 0;

  const error = entry.error ?? squad.error ?? candidates.error;
  if (error) return <View style={s.page}><ErrorBox error={error} /></View>;
  if (!entry.data || !squad.data || !next) return <Loading />;

  if (!out) {
    return (
      <FlatList
        data={POS_ORDER.flatMap((pos) => squad.data.filter((p) => p.position === pos))}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={<Text style={s.lead}>Vem sålde du inför {next.name.replace('Gameweek', 'GW')}?</Text>}
        renderItem={({ item }) => (
          <Row p={item} right={fmtPrice(sellOf.get(item.id) ?? item.price)} sub={POS_LABEL[item.position]} onPress={() => setOut(item)} />
        )}
      />
    );
  }

  const budget = bank + (sellOf.get(out.id) ?? out.price);
  const add = (inn: PlayerRow) => {
    updatePrefs({ made: [...settings.prefs.made, { event: next.id, out: pick(out), in: pick(inn) }] });
    router.back();
  };
  const list = (candidates.data ?? []).filter((p) => !ids.includes(p.id));
  return (
    <View style={{ flex: 1 }}>
      <View style={s.filters}>
        <Text style={s.lead}>Vem köpte du istället för {out.name}?</Text>
        <Text style={[s.hint, { paddingHorizontal: space.lg }]}>Du har {fmtPrice(budget)} att handla för. Spelare du inte har råd med är gråa.</Text>
        <TextInput value={q} onChangeText={setQ} placeholder="Sök spelare" accessibilityLabel="Sök spelare" style={s.search} autoCorrect={false} autoFocus />
        <Pressable onPress={() => setOut(null)} accessibilityRole="button"><Text style={s.link}>← Välj en annan spelare att sälja</Text></Pressable>
      </View>
      {candidates.isPending ? <Loading /> : (
        <FlatList
          data={list}
          keyExtractor={(p) => String(p.id)}
          renderItem={({ item }) => (
            <Row p={item} right={fmtPrice(item.price)} sub={`${fmtXp(item.xp_total)} p på ${horizon} omg`}
              disabled={item.price > budget} onPress={() => add(item)} />
          )}
          ListEmptyComponent={<Text style={[s.hint, { padding: space.lg }]}>Inga spelare matchar.</Text>}
        />
      )}
    </View>
  );
}

function Row({ p, right, sub, onPress, disabled }: { p: PlayerRow; right: string; sub: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={[s.row, disabled && { opacity: 0.4 }]}>
      <View style={{ flex: 1 }}>
        <Text style={s.name}>{p.name} <Text style={s.team}>{p.team}</Text></Text>
        <Text style={s.hint}>{sub}</Text>
      </View>
      <Text style={s.price}>{right}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: space.lg },
  lead: { fontSize: 18, fontWeight: '700', color: colors.ink, padding: space.lg, paddingBottom: space.sm },
  filters: { paddingBottom: space.sm, borderBottomWidth: 1, borderColor: colors.rule, backgroundColor: colors.card },
  search: { marginHorizontal: space.lg, marginTop: space.sm, borderWidth: 1, borderColor: colors.rule, borderRadius: 8, paddingHorizontal: space.md, minHeight: 44, fontSize: 16, backgroundColor: '#fff' },
  hint: { fontSize: 13, color: colors.mute, paddingHorizontal: 0 },
  link: { color: colors.pitch, fontWeight: '600', padding: space.lg, paddingBottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, backgroundColor: colors.card, minHeight: 56 },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  team: { fontSize: 13, color: colors.mute, fontWeight: '400' },
  price: { fontSize: 16, fontWeight: '700', color: colors.ink, width: 60, textAlign: 'right' },
});
