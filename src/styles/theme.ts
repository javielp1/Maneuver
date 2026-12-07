import { StyleSheet } from 'react-native';

export const colors = {
  background: '#F4F6F0',
  surface: '#FFFFFF',
  secondarySurface: '#E0EBCF',
  textPrimary: '#192C25',
  textSecondary: '#496056',
  divider: '#D8E2D3',
  border: '#698074',
  buttonBg: '#192C25',
  buttonText: '#FFFFFF',
  lime: '#B8ED54',
  error: '#A12C30',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const sharedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenTitle: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  bodyText: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  placeholder: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  input: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.textPrimary,
    fontSize: 15,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  detailRow: {
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  inlineAction: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  detailsPanel: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  accentCard: {
    backgroundColor: colors.secondarySurface,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  itemTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  detailText: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  emphasisText: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  errorText: {
    color: colors.error,
    fontSize: 15,
    lineHeight: 22,
  },
});
