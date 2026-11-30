import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { WorkoutDetails } from '@/components/workout/workout-details';
import { useSchedule } from '@/context/schedule-context';
import { useWorkout } from '@/context/workout-context';
import { formatTime } from '@/utils/schedule';

export default function WorkoutPreviewScreen() {
  const { setSelectedDay } = useSchedule();
  const { acceptPreview, cancelPreview, canShiftPreviewLater, isGenerating, moveToNextSlot, preview, regenerate, shiftPreviewLater } = useWorkout();
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!preview) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No workout preview</Text>
        <Text style={styles.emptyBody}>Generate a workout from your schedule to see it here.</Text>
        <Pressable onPress={() => router.replace('/schedule' as Href)} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Back to Schedule</Text>
        </Pressable>
      </View>
    );
  }

  async function handleAccept() {
    if (!preview || isSaving || isGenerating) return;

    setIsSaving(true);
    setMessage('');

    try {
      const accepted = await acceptPreview();

      if (accepted) {
        setSelectedDay(accepted.day);
        router.replace('/schedule' as Href);
      }
    } catch {
      setMessage('Failed to save workout. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    cancelPreview();
    router.replace('/schedule' as Href);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.slotCard}>
        <Text style={styles.previewLabel}>TEMPORARY SCHEDULE PREVIEW</Text>
        <Text style={styles.slotDay}>
          {preview.slot.day}{preview.slot.scheduledDate ? ` · ${preview.slot.scheduledDate}` : ''}
        </Text>
        <Text style={styles.slotTime}>{formatTime(preview.slot.startTime)} – {formatTime(preview.slot.endTime)}</Text>
        {preview.notice ? <Text style={styles.slotNotice}>{preview.notice}</Text> : null}
      </View>
      <WorkoutDetails workout={preview.workout} onExercisePress={(exerciseId) => router.push({
        pathname: '/workout/exercise/[id]',
        params: { id: String(exerciseId), workoutId: preview.workout.id, source: 'preview' },
      })} />

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Pressable onPress={handleAccept} disabled={isSaving || isGenerating} style={[styles.primaryButton, (isSaving || isGenerating) && styles.disabled]}>
        <Text style={styles.primaryText}>{isSaving ? 'Saving...' : 'Keep Workout'}</Text></Pressable>
      <View style={styles.actionGrid}>
        <Action disabled={isSaving || isGenerating || !canShiftPreviewLater} label="10 min later →" onPress={() => {
          const result = shiftPreviewLater();
          setMessage(result.success ? 'Moved workout 10 minutes later.' : result.message);
        }} />
        <Action disabled={isSaving || isGenerating} label="Next Available Time" onPress={() => {
          const result = moveToNextSlot();
          setMessage(result.success ? 'Moved to the next available opening.' : result.message);
        }} />
        <Action disabled={isSaving || isGenerating} label={isGenerating ? 'Generating…' : 'Regenerate Workout'} onPress={async () => {
          setMessage('');
          const result = await regenerate();
          setMessage(result.success ? 'Generated a different workout.' : result.message);
        }} />
        <Action disabled={isSaving || isGenerating} label="Edit Preferences" onPress={() => router.push('/workout/preferences' as Href)} />
        <Action disabled={isSaving || isGenerating} label="Back to Schedule" onPress={() => router.replace('/schedule' as Href)} />
      </View>
      {isGenerating ? <ActivityIndicator style={styles.loader} /> : null}
      <Pressable disabled={isSaving || isGenerating} onPress={handleCancel} style={[styles.cancelButton, (isSaving || isGenerating) && styles.disabled]}>
        <Text style={styles.cancelText}>Cancel Workout</Text></Pressable>
    </ScrollView>
  );
}

function Action({ disabled = false, label, onPress }: { disabled?: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.actionButton, disabled && styles.disabled]}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' }, content: { padding: 20, paddingBottom: 48 },
  slotCard: { backgroundColor: '#fff7e6', borderColor: '#f2b84b', borderRadius: 14, borderStyle: 'dashed', borderWidth: 2, marginBottom: 22, padding: 16 },
  previewLabel: { color: '#9a6700', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  slotDay: { color: '#17212b', fontSize: 20, fontWeight: '800', marginTop: 6 },
  slotTime: { color: '#66727d', marginTop: 4 },
  slotNotice: { color: '#805500', lineHeight: 19, marginTop: 9 },
  message: { backgroundColor: '#e9f1fa', borderRadius: 10, color: '#234f7d', lineHeight: 20, marginTop: 22, padding: 13 },
  primaryButton: { alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 24, padding: 15 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  actionButton: { alignItems: 'center', backgroundColor: '#fff', borderColor: '#2563a6', borderRadius: 10, borderWidth: 1, flexBasis: '47%', flexGrow: 1, padding: 13 },
  actionText: { color: '#2563a6', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  disabled: { opacity: 0.55 }, loader: { marginTop: 12 },
  cancelButton: { alignItems: 'center', marginTop: 14, padding: 13 }, cancelText: { color: '#b42318', fontWeight: '800' },
  empty: { alignItems: 'center', backgroundColor: '#f5f7fb', flex: 1, justifyContent: 'center', padding: 28 },
  emptyTitle: { color: '#17212b', fontSize: 23, fontWeight: '800' }, emptyBody: { color: '#66727d', marginTop: 8, textAlign: 'center' },
});
