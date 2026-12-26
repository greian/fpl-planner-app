import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Chip, ErrorBox, Label, Loading, Segmented, Title } from './ui';
import { CHIP_HELP, CHIP_LABEL } from '@/lib/labels';
import { useSettings } from '@/lib/settings';
import { colors, space } from '@/lib/theme';
import type { ChipName, ChipSetting, ChipStatus } from '@/lib/types';

type Mode = 'off' | 'auto' | 'pick';

/** Chip settings for the planned gameweeks `gws`. */
export function ChipsCard({ gws }: { gws: number[] }) {
  const { settings, api, updatePrefs } = useSettings();
  const entryId = settings.entryId!;
  const entry = useQuery({ queryKey: ['entry', settings.apiUrl, entryId], queryFn: () => api.entry(entryId) });
  const prefs = settings.prefs.chips;
  const last = gws.at(-1) ?? 0;

  if (entry.isPending) return <Card><Title>Chips</Title><Loading /></Card>;
  if (entry.error) return <ErrorBox error={entry.error} onRetry={() => entry.refetch()} />;

  const chips = entry.data.chips ?? [];
  const open = chips.filter((c) => c.usedIn === null && gws.some((e) => e >= c.fromEvent && e <= c.toEvent));
  const used = chips.filter((c) => c.usedIn !== null).sort((a, b) => a.usedIn! - b.usedIn!);
  const set = (chip: ChipName, v: ChipSetting | undefined) => {
    const next = { ...prefs };
    if (v === undefined) delete next[chip]; else next[chip] = v;
    updatePrefs({ chips: next });
  };

  return (
    <Card>
      <Title>Chips</Title>
      {open.length === 0 ? <Text style={s.mute}>Inga chips kvar att spela de här omgångarna.</Text> : null}
      {open.map((c) => <ChipRow key={`${c.chip}-${c.fromEvent}`} c={c} gws={gws} last={last} value={prefs[c.chip]} onChange={(v) => set(c.chip, v)} />)}
      {used.length ? (
        <Text style={[s.mute, { marginTop: space.sm }]}>
          Använda: {used.map((c) => `${CHIP_LABEL[c.chip]} GW${c.usedIn}`).join(', ')}
        </Text>
      ) : null}
    </Card>
  );
}

function ChipRow({ c, gws, last, value, onChange }: {
  c: ChipStatus; gws: number[]; last: number; value: ChipSetting | undefined; onChange: (v: ChipSetting | undefined) => void;
}) {
  const expires = c.toEvent <= last;
  const effective: ChipSetting = value ?? (expires ? 'auto' : 'off');
  const mode: Mode = typeof effective === 'number' ? 'pick' : effective;
  const inWindow = gws.filter((e) => e >= c.fromEvent && e <= c.toEvent);
  const hint = expires
    ? `Går ut efter GW${c.toEvent}. Används annars inte alls.`
    : `Kan spelas GW${c.fromEvent}–${c.toEvent}. Auto spelar det om det lönar sig inom planen, även om en senare omgång kunde vara bättre.`;

  return (
    <View style={s.row}>
      <Label hint={`${CHIP_HELP[c.chip]} ${hint}`}>{CHIP_LABEL[c.chip]}</Label>
      <Segmented<Mode>
        options={[{ label: 'Av', value: 'off' }, { label: 'Auto', value: 'auto' }, { label: 'Välj omgång', value: 'pick' }]}
        value={mode}
        onChange={(m) => onChange(m === 'pick' ? inWindow[0] : m)}
      />
      {mode === 'pick' ? (
        <View style={s.chips}>
          {inWindow.map((e) => <Chip key={e} label={`GW${e}`} on={effective === e} onPress={() => onChange(e)} />)}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  row: { marginBottom: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
  mute: { color: colors.mute, fontSize: 14 },
});
