import { Link, router, type Href } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { loginUser } from '@/services/api';
import { useAuth } from '@/context/auth-context';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const { setToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin() {
  if (isLoading) return;
  const trimmedEmail = email.trim();
  const newErrors = { email: '', password: '' };

  if (!trimmedEmail) newErrors.email = 'Email is required.';
  else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    newErrors.email = 'Please enter a valid email address.';
  }
  if (!password) newErrors.password = 'Password is required.';

  setErrors(newErrors);
  setSuccessMessage('');
  if (newErrors.email || newErrors.password) return;

  setIsLoading(true);
  try {
    const result = await loginUser(trimmedEmail, password);
    if (!result.token) throw new Error('No authentication token received.');
    setToken(result.token);
    setSuccessMessage('Login successful!');
    router.replace('/schedule' as Href);
  } catch (error) {
    setErrors((current) => ({
      ...current,
      password: error instanceof Error ? error.message : 'Login failed.',
    }));
  } finally {
    setIsLoading(false);
  }
}

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.subtitle}>Log in to continue your fitness journey.</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, errors.email ? styles.inputError : null]}
              placeholder="Enter your email"
              placeholderTextColor="#7d8790"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setErrors((current) => ({ ...current, email: '' }));
                setSuccessMessage('');
              }}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.passwordContainer, errors.password ? styles.inputError : null]}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#7d8790"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setErrors((current) => ({ ...current, password: '' }));
                  setSuccessMessage('');
                }}
              />
              <Pressable
                style={styles.toggleButton}
                onPress={() => setShowPassword((current) => !current)}
                hitSlop={8}>
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </Pressable>
            </View>
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          </View>

          {successMessage ? <Text style={styles.successText}>{successMessage}</Text> : null}
          <Pressable style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Login</Text>
          </Pressable>
          <Link href="/signup" asChild>
            <Pressable style={styles.navigationLink}>
              <Text style={styles.navigationText}>
                Don&apos;t have an account? <Text style={styles.navigationAction}>Sign Up</Text>
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f9fc' },
  scrollContent: {
    flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40,
  },
  form: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  heading: { color: '#1f2933', fontSize: 30, fontWeight: '700', textAlign: 'center' },
  subtitle: {
    color: '#66727d', fontSize: 15, lineHeight: 22, marginBottom: 32, marginTop: 8,
    textAlign: 'center',
  },
  fieldGroup: { marginBottom: 18 },
  label: { color: '#28343f', fontSize: 15, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: '#fff', borderColor: '#d7dde3', borderRadius: 12, borderWidth: 1,
    color: '#1f2933', fontSize: 16, paddingHorizontal: 16, paddingVertical: 14,
  },
  passwordContainer: {
    alignItems: 'center', backgroundColor: '#fff', borderColor: '#d7dde3', borderRadius: 12,
    borderWidth: 1, flexDirection: 'row', paddingRight: 4,
  },
  passwordInput: {
    color: '#1f2933', flex: 1, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14,
  },
  toggleText: { color: '#2563a6', fontSize: 14, fontWeight: '600' },
  toggleButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 58,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  inputError: { borderColor: '#c62828' },
  errorText: { color: '#c62828', fontSize: 13, marginLeft: 4, marginTop: 6 },
  successText: { color: '#2e7d32', fontSize: 14, marginBottom: 12, textAlign: 'center' },
  button: {
    alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12,
    justifyContent: 'center', marginTop: 6, minHeight: 50, paddingHorizontal: 20,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  navigationLink: { alignItems: 'center', marginTop: 18, padding: 12 },
  navigationText: { color: '#596570', fontSize: 15, textAlign: 'center' },
  navigationAction: { color: '#2563a6', fontWeight: '700' },
});
