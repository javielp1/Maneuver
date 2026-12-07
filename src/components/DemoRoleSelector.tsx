import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/context/AppContext';
import { colors, spacing } from '@/styles/theme';

export function DemoRoleSelector() {
  const { role, setRole } = useApp();

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <Ionicons name="flash" size={18} color={colors.lime} />
        <Text style={styles.wordmark}>MANEUVER</Text>
      </View>
      <View style={styles.options}>
        {(['client', 'trainer'] as const).map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={option === 'client' ? 'Client demo' : 'Trainer demo'}
            accessibilityState={{ selected: role === option }}
            onPress={() => {
              if (role === option) return;
              setRole(option);
              router.navigate('/');
            }}
            style={[styles.option, role === option && styles.selected]}
          >
            <Text style={[styles.label, role === option && styles.selectedLabel]}>
              {option === 'client' ? 'Client' : 'Trainer'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: colors.buttonBg,
  },
  options: {
    flexDirection: 'row',
    backgroundColor: colors.secondarySurface,
    borderRadius: 10,
    paddingHorizontal: 2,
  },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    borderRadius: 7,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
  wordmark: { color: colors.buttonText, fontSize: 18, fontWeight: '900', fontStyle: 'italic', letterSpacing: 0.6, flexShrink: 1 },
  selected: { backgroundColor: colors.lime },
  label: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  selectedLabel: { fontWeight: '800' },
});
