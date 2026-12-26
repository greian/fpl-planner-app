import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { TeamIdForm } from '@/components/TeamIdForm';
import { Button, Card, Label, Title } from '@/components/ui';
import { useSettings } from '@/lib/settings';
import { colors, space } from '@/lib/theme';

export default function SettingsScreen() {
  const { settings, update, api } = useSettings();
  const [url, setUrl] = useState(settings.apiUrl);
  const meta = useQuery({ queryKey: ['meta', settings.apiUrl], queryFn: api.meta, retry: 0 });
  const validUrl = /^https?:\/\/\S+$/.test(url.trim());

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Card><TeamIdForm /></Card>
      <Card>
        <Title>Server</Title>
        <Label hint="På en telefon fungerar inte localhost: ange datorns adress i nätverket, t.ex. http://192.168.1.20:3000. Android-emulatorn når datorn på http://10.0.2.2:3000.">Adress till API:t</Label>
        <TextInput value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url"
          accessibilityLabel="Adress till API:t" style={s.input} />
        <Button title="Spara adress" disabled={!validUrl || url.trim() === settings.apiUrl} onPress={() => update({ apiUrl: url.trim().replace(/\/$/, '') })} />
        <Text style={[s.status, { color: meta.error ? colors.danger : colors.mute }]}>
          {meta.isPending ? 'Kontrollerar servern…'
            : meta.error ? (meta.error as Error).message
            : meta.data?.dataUpdatedAt ? `Ansluten. Data hämtad ${new Date(meta.data.dataUpdatedAt).toLocaleString('sv-SE')}.`
            : 'Ansluten, men servern har ingen data än.'}
        </Text>
      </Card>
      <Text style={s.small}>Appen sparar bara lag-ID, serveradress och dina planeringsval, och bara på den här enheten.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: space.lg, paddingBottom: space.xl * 2 },
  input: { borderWidth: 1, borderColor: colors.rule, borderRadius: 8, minHeight: 48, paddingHorizontal: space.md, fontSize: 16, backgroundColor: '#fff', marginBottom: space.md },
  status: { marginTop: space.md, fontSize: 14 },
  small: { fontSize: 13, color: colors.mute, textAlign: 'center' },
});
