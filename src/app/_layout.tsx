import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SettingsProvider, useSettings } from '@/lib/settings';
import { Loading } from '@/components/ui';
import { colors } from '@/lib/theme';

function Gate() {
  const { ready } = useSettings();
  if (!ready) return <Loading />;
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.pitch }, headerTintColor: '#fff', contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="plan-result" options={{ title: 'Din plan', headerBackTitle: 'Planera' }} />
      <Stack.Screen name="made-transfer" options={{ title: 'Byte du gjort', headerBackTitle: 'Mitt lag', presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60_000, retry: 1 } } }));
  return (
    <QueryClientProvider client={client}>
      <SettingsProvider>
        <StatusBar style="light" />
        <Gate />
      </SettingsProvider>
    </QueryClientProvider>
  );
}
