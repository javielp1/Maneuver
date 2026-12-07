import { useState, type ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, sharedStyles, spacing } from '@/styles/theme';

export function DetailSection({ title, summary, icon, progress, children }: {
  title: string;
  summary: string;
  icon: keyof typeof Ionicons.glyphMap;
  progress?: number;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.section}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)}
        style={({ pressed }) => [styles.toggle, pressed && sharedStyles.accentCard]}
      >
        <View style={styles.icon}>
          <Ionicons name={icon} size={19} color={colors.textPrimary} />
        </View>
        <View style={styles.label}>
          <Text style={sharedStyles.itemTitle}>{title}</Text>
          <Text style={sharedStyles.bodyText}>{summary}</Text>
          {progress !== undefined && (
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress}%` }]} />
            </View>
          )}
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </Pressable>
      <View style={[styles.content, !expanded && styles.hidden]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider },
  toggle: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.secondarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 6, marginTop: spacing.xs, borderRadius: 3, backgroundColor: colors.secondarySurface, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3, backgroundColor: colors.textPrimary },
  label: { flex: 1 },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  hidden: { display: 'none' },
});
