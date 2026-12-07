import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/styles/theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive';
  compact?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  compact = false,
  disabled = false,
}: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        (variant === 'outline' || variant === 'destructive') && styles.outline,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.label,
          compact && styles.compactLabel,
          styles.lightLabel,
          variant === 'destructive' && styles.destructiveLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  compact: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  primary: {
    backgroundColor: colors.lime,
  },
  secondary: {
    backgroundColor: colors.secondarySurface,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    backgroundColor: colors.secondarySurface,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  compactLabel: {
    fontSize: 13,
  },
  destructiveLabel: {
    color: colors.error,
  },
  lightLabel: {
    color: colors.textPrimary,
  },
});
