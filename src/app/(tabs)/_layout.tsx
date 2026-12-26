import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { colors } from '@/lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;
function icon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.pitch },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.pitch,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Mitt lag', tabBarIcon: icon('shirt-outline') }} />
      <Tabs.Screen name="plan" options={{ title: 'Planera', tabBarIcon: icon('options-outline') }} />
      <Tabs.Screen name="players" options={{ title: 'Spelare', tabBarIcon: icon('search-outline') }} />
      <Tabs.Screen name="settings" options={{ title: 'Inställningar', tabBarIcon: icon('settings-outline') }} />
    </Tabs>
  );
}
