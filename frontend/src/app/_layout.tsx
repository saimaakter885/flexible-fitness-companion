import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Pressable, Text, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ScheduleProvider } from '@/context/schedule-context';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <ScheduleProvider>
        <AnimatedSplashOverlay />
        <Stack>
          <Stack.Screen
            name="schedule"
            options={{ title: 'My Schedule', headerBackVisible: false }}
          />
          <Stack.Screen name="activity/new" options={{ title: 'Add Activity' }} />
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
      </ScheduleProvider>
    </ThemeProvider>
  );
}
