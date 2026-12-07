import { Stack } from 'expo-router';
import { AppStatusBar } from '@/components/AppStatusBar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '@/context/AppContext';
import { colors } from '@/styles/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppStatusBar />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.textPrimary,
            headerBackButtonDisplayMode: 'minimal',
            headerTitleStyle: {
              color: colors.textPrimary,
              fontSize: 16,
              fontWeight: '600',
            },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="client/[id]" options={{ title: 'Client details' }} />
          <Stack.Screen name="trainer/[id]" options={{ title: 'Trainer details' }} />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
