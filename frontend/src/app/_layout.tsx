import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Pressable, Text, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ScheduleProvider } from '@/context/schedule-context';
import { WorkoutProvider } from '@/context/workout-context';
import { AuthProvider } from '@/context/auth-context';

SplashScreen.preventAutoHideAsync();

function ScheduleHeaderActions() {
  return (
    <Link href={'/progress' as Href} asChild>
      <Pressable hitSlop={8} style={{ marginRight: 24 }}>
        <Text style={{ color: '#2563a6', fontSize: 18, fontWeight: '600' }}>My Progress</Text>
      </Pressable>
    </Link>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <ScheduleProvider>
          <WorkoutProvider>
          <AnimatedSplashOverlay />
          <Stack>
          <Stack.Screen
            name="schedule"
            options={{
              title: 'My Schedule',
              headerBackVisible: false,
              headerRight: () => <ScheduleHeaderActions />,
            }}
          />
          <Stack.Screen name="progress" options={{ title: 'My Progress' }} />
          <Stack.Screen name="activity/new" options={{ title: 'Add Activity' }} />
          <Stack.Screen name="explore" options={{ title: 'Exercise Library' }} />
          <Stack.Screen name="exercise/[id]" options={{ title: 'Exercise Details' }} />
          <Stack.Screen name="exercise/manage" options={{ title: 'Manage Exercise' }} />
          <Stack.Screen name="workout/preferences" options={{ title: 'Workout Preferences' }} />
          <Stack.Screen name="workout/preview" options={{ title: 'Workout Preview' }} />
          <Stack.Screen name="workout/details/[id]" options={{ title: 'Workout Details' }} />
          <Stack.Screen name="workout/exercise/[id]" options={{ title: 'Exercise Details' }} />
          <Stack.Screen
            name="signup"
            options={{
              title: 'Sign Up',
              headerRight: () => (
                <Link href={'/schedule' as Href} asChild>
                  <Pressable hitSlop={8}>
                    <Text style={{ color: '#2563a6', fontWeight: '700' }}>Schedule</Text>
                  </Pressable>
                </Link>
              ),
            }}
          />
          <Stack.Screen
            name="login"
            options={{
              title: 'Log In',
              headerRight: () => (
                <Link href={'/schedule' as Href} asChild>
                  <Pressable hitSlop={8}>
                    <Text style={{ color: '#2563a6', fontWeight: '700' }}>Schedule</Text>
                  </Pressable>
                </Link>
              ),
            }}
          />
          </Stack>
          </WorkoutProvider>
        </ScheduleProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
