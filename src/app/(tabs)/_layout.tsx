import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DemoRoleSelector } from '@/components/DemoRoleSelector';
import { useApp } from '@/context/AppContext';
import { colors } from '@/styles/theme';

function tabColor(focused: boolean): string {
  return focused ? colors.buttonBg : colors.textSecondary;
}

export default function TabLayout() {
  const { role } = useApp();
  const isTrainer = role === 'trainer';
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <View style={[styles.layout, { paddingTop: insets.top }]}>
      <DemoRoleSelector />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.buttonBg,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: colors.divider,
            height: 54 + bottomInset,
            paddingTop: 6,
            paddingBottom: bottomInset,
          },
          sceneStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => (
              <View style={[styles.icon, focused && styles.activeIcon]}><Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={tabColor(focused)} /></View>
            ),
          }}
        />
        <Tabs.Screen
          name="trainers"
          options={{
            title: isTrainer ? 'My Clients' : 'My Trainers',
            tabBarIcon: ({ focused }) => (
              <View style={[styles.icon, focused && styles.activeIcon]}><Ionicons name={focused ? 'people' : 'people-outline'} size={22} color={tabColor(focused)} /></View>
            ),
          }}
        />
        <Tabs.Screen
          name="booking"
          options={{
            title: isTrainer ? 'Sessions' : 'Booking',
            tabBarIcon: ({ focused }) => (
              <View style={[styles.icon, focused && styles.activeIcon]}><Ionicons name={isTrainer ? 'time-outline' : focused ? 'bookmark' : 'bookmark-outline'} size={22} color={tabColor(focused)} /></View>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: isTrainer ? 'Workouts' : 'Profile',
            tabBarIcon: ({ focused }) => (
              <View style={[styles.icon, focused && styles.activeIcon]}><Ionicons name={isTrainer ? 'barbell-outline' : focused ? 'person' : 'person-outline'} size={22} color={tabColor(focused)} /></View>
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { minWidth: 42, minHeight: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  activeIcon: { backgroundColor: colors.lime },
  layout: { flex: 1, backgroundColor: colors.buttonBg },
});
