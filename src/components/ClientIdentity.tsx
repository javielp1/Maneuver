import { StyleSheet, Text, View } from 'react-native';
import type { Client } from '@/data/models';
import { colors, sharedStyles, spacing } from '@/styles/theme';

export function ClientIdentity({ client, summary }: { client: Client; summary: string }) {
  const initials = client.name.trim().split(/\s+/).slice(0, 2).map((name) => name[0]).join('');

  return (
    <View style={styles.identity}>
      <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.avatar}>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      <View style={styles.name}>
        <Text accessibilityRole="header" style={[sharedStyles.screenTitle, styles.title]}>{client.name}</Text>
        <Text style={[sharedStyles.bodyText, styles.subtitle]}>{summary}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.buttonBg,
    borderRadius: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
  title: { color: colors.buttonText, fontSize: 25 },
  subtitle: { color: colors.secondarySurface },
  name: { flex: 1 },
});
