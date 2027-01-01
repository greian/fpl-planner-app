import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChipsCard } from '@/components/ChipsCard';
import { TeamIdForm } from '@/components/TeamIdForm';
import { Button, Card, Chip, ErrorBox, Label, Loading, Segmented, Stepper, Title } from '@/components/ui';
import { POS_LABEL } from '@/lib/labels';
import { defaultPrefs, madeFor, useSettings } from '@/lib/settings';
import { colors, space } from '@/lib/theme';
import type { PlanRequest } from '@/lib/types';

const DECAY = [
  { label: 'Nu', value: 0.8 },
  { label: 'Balans', value: 0.9 },
  { label: 'Långsikt', value: 0.97 },
];
const HITS: { label: string; value: number }[] = [
  { label: 'Inga', value: 0 }, { label: 'Max 1', value: 1 }, { label: 'Max 2', value: 2 }, { label: 'Fritt', value: -1 },
];

export default function PlanScreen() {
  const { settings, api, updatePrefs, setPlan } = useSettings();
  const p = settings.prefs;
  const meta = useQuery({ queryKey: ['meta', settings.apiUrl], queryFn: api.meta });
  const teams = useQuery({ queryKey: ['teams', settings.apiUrl], queryFn: api.teams, staleTime: 24 * 3600_000 });
  const plan = useMutation({
    mutationFn: (body: PlanRequest) => api.plan(body),
    onSuccess: (data) => { setPlan(data); router.push('/plan-result'); },
  });

  if (!settings.entryId) {
    return <ScrollView contentContainerStyle={s.page}><Card><TeamIdForm /></Card></ScrollView>;
  }

  const first = meta.data?.nextEvent?.id;
  const gws = first ? Array.from({ length: p.horizon }, (_, i) => first + i).filter((e) => e <= 38) : [];
  const withBelief = Object.entries(p.beliefs).filter(([, b]) => b.factor !== 1);

  const submit = () => {
    plan.mutate({
      entryId: settings.entryId!,
      transfersMade: madeFor(p, first).map((t) => ({ out: t.out.id, in: t.in.id })),
      freeTransfers: p.freeTransfers,
      horizon: p.horizon,
      decay: p.decay,
      locked: p.locked.map((x) => x.id),
      banned: p.banned.map((x) => x.id),
      teamLimits: Object.entries(p.teamMax).filter(([, max]) => max < 3).map(([teamId, max]) => ({ teamId: Number(teamId), max })),
      maxHits: p.maxHits,
      rollGws: p.rollGws.filter((e) => gws.includes(e)),
      playerMultipliers: Object.fromEntries(withBelief.map(([id, b]) => [id, b.factor])),
      // A chip pinned to a gameweek outside the plan would be refused, so let the server decide then.
      chips: Object.fromEntries(Object.entries(p.chips).filter(([, v]) => typeof v !== 'number' || gws.includes(v))),
    });
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Card>
        <Title>Byten</Title>
        <Label hint={madeFor(p, first).length ? `Syns i FPL-appen under Transfers. Räkna bort de ${madeFor(p, first).length} byten du redan gjort.` : 'Syns i FPL-appen under Transfers. FPL visar det inte för andra appar.'}>Fria byten kvar</Label>
        <Stepper value={p.freeTransfers} onChange={(v) => updatePrefs({ freeTransfers: v })} min={0} max={5} />
        <View style={s.gap} />
        <Label hint="Varje extra byte kostar 4 poäng.">Minuspoäng</Label>
        <Segmented options={HITS} value={p.maxHits ?? -1} onChange={(v) => updatePrefs({ maxHits: v < 0 ? undefined : v })} />
        {gws.length > 0 ? (
          <>
            <View style={s.gap} />
            <Label hint="Omgångar där du vill spara bytet istället för att använda det.">Spara byte i</Label>
            <View style={s.chips}>
              {gws.map((e) => (
                <Chip key={e} label={`GW${e}`} on={p.rollGws.includes(e)}
                  onPress={() => updatePrefs({ rollGws: p.rollGws.includes(e) ? p.rollGws.filter((x) => x !== e) : [...p.rollGws, e] })} />
              ))}
            </View>
          </>
        ) : null}
      </Card>

      <Card>
        <Title>Hur långt fram</Title>
        <Label>Antal omgångar</Label>
        <Stepper value={p.horizon} onChange={(v) => updatePrefs({ horizon: v })} min={1} max={meta.data?.projectionHorizon ?? 8} />
        <View style={s.gap} />
        <Label hint="Hur mycket senare omgångar väger jämfört med nästa.">Fokus</Label>
        <Segmented options={DECAY} value={p.decay} onChange={(v) => updatePrefs({ decay: v })} />
      </Card>

      {gws.length ? <ChipsCard gws={gws} /> : null}

      <Card>
        <Title>Dina spelare</Title>
        <Label hint="Lägg till från fliken Spelare.">Måste vara med</Label>
        <View style={s.chips}>
          {p.locked.length ? p.locked.map((x) => (
            <Chip key={x.id} label={`${x.name} (${POS_LABEL[x.position]})`} onRemove={() => updatePrefs({ locked: p.locked.filter((y) => y.id !== x.id) })} />
          )) : <Text style={s.empty}>Inga</Text>}
        </View>
        <View style={s.gap} />
        <Label>Får inte vara med</Label>
        <View style={s.chips}>
          {p.banned.length ? p.banned.map((x) => (
            <Chip key={x.id} label={`${x.name} (${POS_LABEL[x.position]})`} onRemove={() => updatePrefs({ banned: p.banned.filter((y) => y.id !== x.id) })} />
          )) : <Text style={s.empty}>Inga</Text>}
        </View>
        {withBelief.length ? (
          <>
            <View style={s.gap} />
            <Label hint="Din egen tro jämfört med modellen.">Justerade spelare</Label>
            <View style={s.chips}>
              {withBelief.map(([id, b]) => {
                const rest = Object.fromEntries(Object.entries(p.beliefs).filter(([k]) => k !== id));
                return <Chip key={id} label={`${b.player.name} ${b.factor > 1 ? '+' : ''}${Math.round((b.factor - 1) * 100)} %`} onRemove={() => updatePrefs({ beliefs: rest })} />;
              })}
            </View>
          </>
        ) : null}
      </Card>

      <Card>
        <Title>Max spelare per lag</Title>
        <Label hint="FPL tillåter 3. Sätt lägre för lag du vill undvika.">Tryck på ett lag för att sänka gränsen</Label>
        {teams.data ? (
          <View style={s.chips}>
            {teams.data.map((t) => {
              const max = p.teamMax[String(t.id)] ?? 3;
              return (
                <Chip key={t.id} label={`${t.short_name} ${max}`} on={max < 3}
                  onPress={() => updatePrefs({ teamMax: { ...p.teamMax, [String(t.id)]: max === 0 ? 3 : max - 1 } })} />
              );
            })}
          </View>
        ) : teams.error ? <ErrorBox error={teams.error} onRetry={() => teams.refetch()} /> : <Loading />}
      </Card>

      {plan.error ? <ErrorBox error={plan.error} /> : null}
      {plan.isPending ? <Loading text="Räknar fram din plan. Det kan ta upp till en halv minut." /> : (
        <Button title="Skapa plan" onPress={submit} disabled={!first} />
      )}
      <View style={s.gap} />
      <Button kind="ghost" title="Återställ inställningarna" onPress={() => updatePrefs({ ...defaultPrefs })} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: space.lg, paddingBottom: space.xl * 2 },
  gap: { height: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  empty: { color: colors.mute, fontSize: 15 },
});
