import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, spacing } from '@/styles/theme';

export function FilterOptions({ label, options, selected, onSelect }: {
  label: string;
  options: { value: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <ScrollView horizontal accessibilityLabel={label} style={styles.scroll} contentContainerStyle={styles.options}>
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option.value)}
            style={[styles.option, active && styles.active]}
          >
            <Text style={styles.label}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0 },
  options: { gap: spacing.sm },
  option: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.secondarySurface,
  },
  active: { backgroundColor: colors.lime },
  label: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
});
