import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { TimePeriod } from '@/utils/schedule-time';

type TimeInputProps = {
  error?: string;
  label: string;
  onChangePeriod: (period: TimePeriod) => void;
  onChangeValue: (value: string) => void;
  period: TimePeriod;
  value: string;
};

const PERIODS: TimePeriod[] = ['AM', 'PM'];

export function TimeInput({
  error,
  label,
  onChangePeriod,
  onChangeValue,
  period,
  value,
}: TimeInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={`${label}, hour and minutes`}
          keyboardType="numbers-and-punctuation"
          maxLength={5}
          onChangeText={onChangeValue}
          placeholder="9:30"
          placeholderTextColor="#87919a"
          style={[styles.input, error && styles.inputError]}
          value={value}
        />
        <View accessibilityLabel={`${label} AM or PM`} style={styles.periodGroup}>
          <Text style={styles.periodLabel}>AM/PM</Text>
          <View style={styles.periodButtons}>
            {PERIODS.map((option) => {
              const selected = period === option;
              return (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  key={option}
                  onPress={() => onChangePeriod(option)}
                  style={[styles.periodButton, selected && styles.periodButtonSelected]}>
                  <Text style={[styles.periodText, selected && styles.periodTextSelected]}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
      <Text style={styles.helperText}>
        Enter an hour from 1–12 and minutes from 00–59, then select AM or PM.
      </Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginTop: 18 },
  label: { color: '#28343f', fontSize: 15, fontWeight: '700', marginBottom: 8 },
  inputRow: { alignItems: 'flex-end', flexDirection: 'row', gap: 10 },
  input: {
    backgroundColor: '#fff', borderColor: '#d3dae1', borderRadius: 12, borderWidth: 1,
    color: '#17212b', flex: 1, fontSize: 16, minHeight: 50, paddingHorizontal: 15,
    paddingVertical: 14,
  },
  inputError: { borderColor: '#c83c3c' },
  periodGroup: { gap: 5 },
  periodLabel: { color: '#66727d', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  periodButtons: {
    backgroundColor: '#e7ebf0', borderRadius: 10, flexDirection: 'row', overflow: 'hidden',
  },
  periodButton: { minWidth: 45, paddingHorizontal: 10, paddingVertical: 15 },
  periodButtonSelected: { backgroundColor: '#2563a6' },
  periodText: { color: '#44515d', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  periodTextSelected: { color: '#fff' },
  helperText: { color: '#66727d', fontSize: 12, lineHeight: 18, marginTop: 7 },
  errorText: { color: '#b42318', fontSize: 13, marginTop: 6 },
});
