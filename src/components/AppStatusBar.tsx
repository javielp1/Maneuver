import { useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export function AppStatusBar() {
  const [group] = useSegments();
  return <StatusBar style={group === '(tabs)' ? 'light' : 'dark'} />;
}
