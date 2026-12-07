import { useState } from 'react';
import { Keyboard, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, sharedStyles, spacing } from '@/styles/theme';
import { daysInMonth, formatDeadline, getDeadlineError, localDeadlineDate } from '@/utils/goalDeadline';
import { PrimaryButton } from './PrimaryButton';

const optionHeight = 44;
const visibleOptions = 4;
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type DeadlinePickerProps = {
  value: string;
  onChange: (value: string) => void;
};

export function DeadlinePicker({ value, onChange }: DeadlinePickerProps) {
  const [visible, setVisible] = useState(false);
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [initialIndexes, setInitialIndexes] = useState([0, 0, 0]);
  const [error, setError] = useState('');
  const currentYear = new Date().getFullYear();

  function open() {
    Keyboard.dismiss();
    const date = getDeadlineError(value) ? localDeadlineDate(new Date()) : value;
    const [initialYear, initialMonth, initialDay] = date.split('-').map(Number);
    setInitialIndexes([initialMonth - 1, initialDay - 1, initialYear - currentYear]);
    setYear(initialYear);
    setMonth(initialMonth);
    setDay(initialDay);
    setError('');
    setVisible(true);
  }

  function changeDate(nextYear: number, nextMonth: number, nextDay: number) {
    setYear(nextYear);
    setMonth(nextMonth);
    setDay(Math.min(nextDay, daysInMonth(nextYear, nextMonth)));
    setError('');
  }

  function confirm() {
    const deadline = formatDeadline(year, month, day);
    const message = getDeadlineError(deadline);
    if (message) {
      setError(message);
      return;
    }
    onChange(deadline);
    setVisible(false);
  }

  const columns = [
    {
      label: 'Month',
      options: months,
      selectedIndex: month - 1,
      select: (index: number) => changeDate(year, index + 1, day),
    },
    {
      label: 'Day',
      options: Array.from({ length: daysInMonth(year, month) }, (_, index) => String(index + 1)),
      selectedIndex: day - 1,
      select: (index: number) => changeDate(year, month, index + 1),
    },
    {
      label: 'Year',
      options: Array.from({ length: 100 }, (_, index) => String(currentYear + index)),
      selectedIndex: year - currentYear,
      select: (index: number) => changeDate(currentYear + index, month, day),
    },
  ];

  return (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={value ? `Deadline, ${value}` : 'Choose deadline'}
        onPress={open}
        style={sharedStyles.input}
      >
        <Text style={value ? sharedStyles.emphasisText : sharedStyles.bodyText}>
          {value ? `Deadline: ${value}` : 'Choose deadline'}
        </Text>
      </TouchableOpacity>
      {visible && (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
          <SafeAreaView style={styles.overlay}>
            <View accessibilityViewIsModal style={styles.sheet}>
              <Text accessibilityRole="header" style={sharedStyles.itemTitle}>Choose deadline</Text>
              <Text accessibilityLiveRegion="polite" style={sharedStyles.bodyText}>
                {formatDeadline(year, month, day)}
              </Text>
              <View style={styles.columns}>
                {columns.map(({ label, options, selectedIndex, select }, columnIndex) => (
                  <View key={label} style={styles.column}>
                    <Text style={sharedStyles.emphasisText}>{label}</Text>
                    <ScrollView
                      style={styles.options}
                      persistentScrollbar
                      contentOffset={{
                        x: 0,
                        y: Math.max(0, Math.min(
                          initialIndexes[columnIndex] - 1,
                          options.length - visibleOptions,
                        )) * optionHeight,
                      }}
                    >
                      {options.map((option, index) => (
                        <TouchableOpacity
                          key={option}
                          accessibilityRole="button"
                          accessibilityLabel={`${label} ${option}`}
                          accessibilityState={{ selected: index === selectedIndex }}
                          style={[styles.option, index === selectedIndex && styles.selected]}
                          onPress={() => select(index)}
                        >
                          <Text style={index === selectedIndex ? sharedStyles.emphasisText : sharedStyles.bodyText}>
                            {index === selectedIndex ? '✓ ' : ''}{option}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                ))}
              </View>
              {error ? <Text accessibilityRole="alert" style={sharedStyles.errorText}>{error}</Text> : null}
              <View style={styles.actions}>
                <PrimaryButton label="Cancel" variant="outline" onPress={() => setVisible(false)} />
                <PrimaryButton label="Confirm date" onPress={confirm} />
              </View>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(32, 44, 39, 0.55)',
  },
  sheet: {
    backgroundColor: colors.surface,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 440,
    maxHeight: '100%',
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  columns: {
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.sm,
  },
  column: {
    flex: 1,
  },
  options: {
    height: optionHeight * visibleOptions,
    flexGrow: 0,
    marginTop: spacing.xs,
  },
  option: {
    minHeight: optionHeight,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: 8,
  },
  selected: {
    backgroundColor: colors.secondarySurface,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
