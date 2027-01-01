import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TeamIdForm } from '@/components/TeamIdForm';
import { Button, Card, ErrorBox, Loading, Title } from '@/components/ui';
import { fmtDeadline, POS_LABEL, POS_ORDER } from '@/lib/labels';
import { madeFor, useSettings } from '@/lib/settings';
import { useEntry, useMeta } from '@/lib/useEntry';
import { colors, fmtPrice, fmtXp, space } from '@/lib/theme';

export default function MyTeam() {
  const { settings, api, updatePrefs } = useSettings();
  const entryId = settings.entryId;
  const meta = useMeta();
  const entry = useEntry();
  const next = meta.data?.nextEvent;
  const made = madeFor(settings.prefs, next?.id);

  // Once the deadline has passed FPL publishes the transfers, so the ones kept here go.
  useEffect(() => {
    const stale = settings.prefs.made.filter((t) => !next || t.event < next.id || (entry.data && entry.data.event >= t.event));
    if (stale.length) updatePrefs({ made: settings.prefs.made.filter((t) => !stale.includes(t)) });
  }, [next?.id, entry.data?.event]);
  const ids = entry.data?.players.map((p) => p.id) ?? [];
  const players = useQuery({
    queryKey: ['players-by-id', settings.apiUrl, ids.join(','), settings.prefs.horizon],
    queryFn: () => api.players({ ids, horizon: settings.prefs.horizon, limit: 15 }),
    enabled: ids.length > 0,
  });

  if (!entryId) {
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Card>
          <Title>Välkommen</Title>
          <Text style={s.body}>Ange ditt FPL-lag-ID så hämtar appen din trupp och kan föreslå byten, startelva och kapten för de kommande omgångarna.</Text>
          <View style={{ height: space.md }} />
          <TeamIdForm />
        </Card>
      </ScrollView>
    );
  }

  const refreshing = entry.isRefetching || players.isRefetching;
  const refresh = () => { entry.reload(); players.refetch(); };
  const sellOf = new Map(entry.data?.players.map((p) => [p.id, p.sellingPrice]));
  const removeMade = (i: number) => updatePrefs({ made: settings.prefs.made.filter((t) => t !== made[i]) });

  return (
    <ScrollView contentContainerStyle={s.page} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      {entry.isPending ? <Loading text="Hämtar ditt lag…" /> : null}
      {entry.error ? <ErrorBox error={entry.error} onRetry={refresh} /> : null}
      {entry.data ? (
        <View style={s.hero}>
          <Text style={s.heroTitle}>{entry.data.teamName}</Text>
          <View style={s.heroRow}>
            <Fact label="Placering" value={entry.data.overallRank?.toLocaleString('sv-SE') ?? '–'} />
            <Fact label="Poäng" value={String(entry.data.totalPoints)} />
            <Fact label="Bank" value={fmtPrice(entry.data.bank)} />
          </View>
          {next ? <Text style={s.deadline}>Deadline {next.name.replace('Gameweek', 'GW')}: {fmtDeadline(next.deadline_time)}</Text> : null}
        </View>
      ) : null}

      {entry.data && next ? (
        <Card>
          <Title>Byten inför {next.name.replace('Gameweek', 'GW')}</Title>
          <Text style={s.small0}>FPL visar byten du gjort först efter deadline. Lägg in dem här så räknar appen med din nya trupp.</Text>
          {made.map((t, i) => (
            <View key={`${t.out.id}-${t.in.id}`} style={s.madeRow}>
              <Text style={[s.name, { flex: 1 }]}>
                <Text style={{ color: colors.danger }}>{t.out.name}</Text>  →  <Text style={{ color: colors.pitch }}>{t.in.name}</Text>
              </Text>
              <Button small kind="ghost" title="Ta bort" onPress={() => removeMade(i)} />
            </View>
          ))}
          <View style={{ height: space.sm }} />
          <Button small kind="ghost" title="Lägg till byte jag gjort" onPress={() => router.push('/made-transfer')} />
          {made.length ? <Text style={s.small}>Kom ihåg att sänka antalet fria byten under Planera.</Text> : null}
        </Card>
      ) : null}

      {players.error ? <ErrorBox error={players.error} onRetry={refresh} /> : null}
      {players.data ? (
        <Card>
          <View style={s.headRow}>
            <Text style={[s.th, { flex: 1 }]}>Spelare</Text>
            <Text style={[s.th, s.num]}>Sälj</Text>
            <Text style={[s.th, s.num]}>Nästa</Text>
            <Text style={[s.th, s.num]}>{settings.prefs.horizon} omg</Text>
          </View>
          {POS_ORDER.map((pos) => (
            <View key={pos}>
              <Text style={s.group}>{POS_LABEL[pos]}</Text>
              {players.data.filter((p) => p.position === pos).sort((a, b) => b.xp_total - a.xp_total).map((p) => (
                <View key={p.id} style={s.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.name}>{p.name} <Text style={s.team}>{p.team}</Text></Text>
                    {p.status !== 'a' && p.news ? <Text style={s.news}>{p.news}</Text> : null}
                  </View>
                  <Text style={s.num}>{fmtPrice(sellOf.get(p.id) ?? p.price)}</Text>
                  <Text style={s.num}>{fmtXp(p.projections[0]?.xp ?? 0)}</Text>
                  <Text style={[s.num, { fontWeight: '700' }]}>{fmtXp(p.xp_total)}</Text>
                </View>
              ))}
            </View>
          ))}
          <Text style={s.small}>Försäljningspriser är uppskattade. Poäng är förväntade poäng enligt modellen. Dra nedåt för att hämta laget från FPL på nytt.</Text>
        </Card>
      ) : null}
      {entry.data ? <Button title="Planera byten" onPress={() => router.push('/plan')} /> : null}
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={s.factValue}>{value}</Text>
      <Text style={s.factLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: space.lg, paddingBottom: space.xl * 2 },
  body: { fontSize: 16, lineHeight: 23, color: colors.ink },
  hero: { backgroundColor: colors.pitch, borderRadius: 10, padding: space.lg, marginBottom: space.md },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800', marginBottom: space.md },
  heroRow: { flexDirection: 'row', gap: space.md },
  factValue: { color: '#fff', fontSize: 20, fontWeight: '700' },
  factLabel: { color: '#D3E8DA', fontSize: 13 },
  deadline: { marginTop: space.md, alignSelf: 'flex-start', backgroundColor: colors.accent, color: colors.ink, fontWeight: '700', paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  headRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.rule, paddingBottom: space.xs },
  th: { fontSize: 13, color: colors.mute, fontWeight: '600' },
  group: { marginTop: space.md, fontSize: 13, fontWeight: '700', color: colors.pitch },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  name: { fontSize: 16, fontWeight: '600', color: colors.ink },
  team: { fontSize: 13, color: colors.mute, fontWeight: '400' },
  news: { fontSize: 13, color: colors.danger },
  num: { width: 52, textAlign: 'right', fontSize: 15, color: colors.ink },
  small: { marginTop: space.md, fontSize: 13, color: colors.mute },
  small0: { fontSize: 14, color: colors.mute, marginBottom: space.sm },
  madeRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
});
