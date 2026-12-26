import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pitch } from '@/components/Pitch';
import { Button, Card, Chip, Title } from '@/components/ui';
import { CHIP_HELP, CHIP_LABEL, CHIP_SHORT, fmtDeadline } from '@/lib/labels';
import { useSettings } from '@/lib/settings';
import { colors, fmtPrice, fmtXp, space } from '@/lib/theme';
import type { PlanPlayer } from '@/lib/types';

export default function PlanResult() {
  const { plan } = useSettings();
  const [i, setI] = useState(0);
  if (!plan) {
    return (
      <View style={s.page}>
        <Card><Text style={s.body}>Ingen plan än. Gör dina val under Planera och tryck på Skapa plan.</Text></Card>
        <Button title="Till Planera" onPress={() => router.replace('/plan')} />
      </View>
    );
  }
  const gw = plan.gameweeks[i]!;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.hero}>
        <Text style={s.heroBig}>{fmtXp(plan.totalExpectedPoints)}</Text>
        <Text style={s.heroText}>förväntade poäng GW{plan.events[0]}–{plan.events.at(-1)}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabs}>
        {plan.gameweeks.map((g, k) => (
          <Chip key={g.event} label={`GW${g.event}${g.chip ? ` · ${CHIP_SHORT[g.chip]}` : ''}`} on={k === i} onPress={() => setI(k)} />
        ))}
      </ScrollView>

      <Card>
        <View style={s.gwHead}>
          <Title>GW{gw.event}</Title>
          <Text style={s.xpBig}>{fmtXp(gw.expectedPoints)} p</Text>
        </View>
        <Text style={s.meta}>Deadline {fmtDeadline(gw.deadline)}</Text>
        {gw.chip ? (
          <View style={s.chipBanner}>
            <Text style={s.chipName}>Spela {CHIP_LABEL[gw.chip]}</Text>
            <Text style={s.chipHelp}>{CHIP_HELP[gw.chip]}</Text>
          </View>
        ) : null}
        <View style={s.facts}>
          <Fact label="Fria byten" value={String(gw.freeTransfersAvailable)} />
          <Fact label="Minuspoäng" value={gw.hits ? `−${gw.hits * 4}` : '0'} warn={gw.hits > 0} />
          <Fact label="Bank efter" value={fmtPrice(gw.bankAfter)} />
        </View>
        {gw.chip === 'freehit' && gw.transfersIn.length ? <Text style={s.fhLabel}>Byten bara för den här omgången:</Text> : null}
        {gw.transfersIn.length === 0 ? (
          <Text style={s.body}>Inga byten. {gw.freeTransfersAvailable > 0 ? 'Spara bytet till nästa omgång.' : ''}</Text>
        ) : gw.transfersOut.map((out, k) => <Transfer key={out.id} out={out} inn={gw.transfersIn[k]!} />)}
      </Card>

      <Pitch xi={gw.startingXI} bench={gw.bench} captain={gw.captain.id} vice={gw.viceCaptain.id}
        tripleCaptain={gw.chip === '3xc'} benchBoost={gw.chip === 'bboost'} />
      <Text style={[s.meta, { marginTop: space.sm }]}>
        {gw.chip === '3xc' ? 'Triple Captain' : 'Kapten'} {gw.captain.name}, vice {gw.viceCaptain.name}. Bänken står i den ordning du bör ställa den.
      </Text>

      {plan.notes.length ? (
        <Card style={{ marginTop: space.lg }}>
          {plan.notes.map((n) => <Text key={n} style={s.note}>{translate(n)}</Text>)}
        </Card>
      ) : null}
      <Text style={s.small}>Data från {new Date(plan.dataUpdatedAt).toLocaleString('sv-SE')}. Förväntade poäng kommer från en förenklad modell.</Text>
    </ScrollView>
  );
}

function Transfer({ out, inn }: { out: PlanPlayer; inn: PlanPlayer }) {
  return (
    <View style={s.transfer}>
      <View style={{ flex: 1 }}>
        <Text style={s.outName}>{out.name}</Text>
        <Text style={s.meta}>{out.team} · sälj {fmtPrice(out.sellingPrice ?? out.price)}</Text>
      </View>
      <Text style={s.arrow}>→</Text>
      <View style={{ flex: 1 }}>
        <Text style={s.inName}>{inn.name}</Text>
        <Text style={s.meta}>{inn.team} · köp {fmtPrice(inn.price)} · {inn.opponents.join(', ')}</Text>
      </View>
    </View>
  );
}

function Fact({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.factValue, warn && { color: colors.danger }]}>{value}</Text>
      <Text style={s.meta}>{label}</Text>
    </View>
  );
}

/** The server writes its notes in English. */
function translate(note: string): string {
  if (note.startsWith('Selling prices are estimated')) return 'Försäljningspriserna är uppskattade och kan skilja 0,1 från FPL.';
  if (note.startsWith('Free Hit was played')) return 'Free Hit spelades förra omgången, så truppen från omgången innan används.';
  if (note.startsWith('The solver hit its time limit')) return 'Beräkningen nådde sin tidsgräns. Planen är bra men kanske inte den allra bästa.';
  if (note.startsWith('No better plan with chips')) return 'Ingen bättre plan med chips hittades i tid, så planen spelar bara chips du har valt omgång för.';
  return note;
}

const s = StyleSheet.create({
  page: { padding: space.lg, paddingBottom: space.xl * 2 },
  body: { fontSize: 16, color: colors.ink, lineHeight: 22 },
  hero: { backgroundColor: colors.pitch, borderRadius: 10, padding: space.lg, marginBottom: space.md },
  heroBig: { color: '#fff', fontSize: 40, fontWeight: '800' },
  heroText: { color: '#D3E8DA', fontSize: 15 },
  tabs: { gap: space.sm, paddingBottom: space.md },
  gwHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  xpBig: { fontSize: 20, fontWeight: '800', color: colors.pitch },
  meta: { fontSize: 13, color: colors.mute },
  facts: { flexDirection: 'row', marginVertical: space.md },
  factValue: { fontSize: 20, fontWeight: '700', color: colors.ink },
  transfer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  outName: { fontSize: 16, fontWeight: '600', color: colors.mute, textDecorationLine: 'line-through' },
  inName: { fontSize: 16, fontWeight: '700', color: colors.ink },
  arrow: { fontSize: 20, color: colors.danger, fontWeight: '700' },
  chipBanner: { backgroundColor: colors.accent, borderRadius: 8, padding: space.md, marginTop: space.md },
  chipName: { fontSize: 17, fontWeight: '800', color: colors.ink },
  chipHelp: { fontSize: 14, color: colors.ink, marginTop: 2 },
  fhLabel: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: space.xs },
  note: { fontSize: 14, color: colors.mute, marginBottom: space.xs },
  small: { fontSize: 13, color: colors.mute, marginTop: space.lg, textAlign: 'center' },
});
