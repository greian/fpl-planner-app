import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, Label } from './ui';
import { useSettings } from '@/lib/settings';
import { colors, space } from '@/lib/theme';

export function TeamIdForm({ onSaved }: { onSaved?: () => void }) {
  const { settings, update } = useSettings();
  const [text, setText] = useState(settings.entryId ? String(settings.entryId) : '');
  const id = Number(text);
  const valid = /^\d{1,9}$/.test(text) && id > 0;
  return (
    <View>
      <Label hint="Gå till Points på fantasy.premierleague.com. Siffran efter /entry/ i adressen är ditt ID.">Ditt FPL-lag-ID</Label>
      <TextInput
        value={text}
        onChangeText={(t) => setText(t.replace(/\D/g, ''))}
        keyboardType="number-pad"
        placeholder="t.ex. 1234567"
        accessibilityLabel="FPL-lag-ID"
        style={{ borderWidth: 1, borderColor: colors.rule, borderRadius: 8, minHeight: 48, paddingHorizontal: space.md, fontSize: 17, backgroundColor: '#fff', marginBottom: space.md }}
      />
      {text && !valid ? <Text style={{ color: colors.danger, marginBottom: space.sm }}>Ange bara siffror.</Text> : null}
      <Button title="Spara" disabled={!valid} onPress={() => { update({ entryId: id }); onSaved?.(); }} />
    </View>
  );
}
