import { Link, router, type Href } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { registerUser } from '@/services/api';

export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  async function handleCreateAccount() {
    if (isLoading) return;

    const newErrors = { fullName: '', email: '', password: '', confirmPassword: '' };

    if (!fullName.trim()) newErrors.fullName = 'Full name is required.';
    if (!email.trim()) newErrors.email = 'Email is required.';
    else if (!email.includes('@') || !email.includes('.')) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!password) newErrors.password = 'Password is required.';
    else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
    }
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password.';
    else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    setSuccessMessage('');
    if (Object.values(newErrors).some(Boolean)) return;

    setIsLoading(true);
    try {
      await registerUser(fullName.trim(), email.trim(), password, confirmPassword);
      setSuccessMessage('Account created successfully!');
      router.replace('/login');
    } catch (error) {
      setErrors((current) => ({
        ...current,
        email: error instanceof Error ? error.message : 'Registration failed.',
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
          <Text style={styles.heading}>Create Your Account</Text>
          <Text style={styles.subtitle}>Start building a fitness routine that works for you.</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={[styles.input, errors.fullName ? styles.inputError : null]}
              placeholder="Enter your full name"
              placeholderTextColor="#7d8790"
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                setErrors((current) => ({ ...current, fullName: '' }));
                setSuccessMessage('');
              }}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}
          </View>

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

          <PasswordField
            label="Password"
            placeholder="Enter your password"
            value={password}
            error={errors.password}
            isVisible={showPassword}
            onToggle={() => setShowPassword((current) => !current)}
            onChange={(value) => {
              setPassword(value);
              setErrors((current) => ({ ...current, password: '' }));
              setSuccessMessage('');
            }}
          />
          <PasswordField
            label="Confirm password"
            placeholder="Confirm your password"
            value={confirmPassword}
            error={errors.confirmPassword}
            isVisible={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((current) => !current)}
            onChange={(value) => {
              setConfirmPassword(value);
              setErrors((current) => ({ ...current, confirmPassword: '' }));
              setSuccessMessage('');
            }}
          />

          {successMessage ? <Text style={styles.successText}>{successMessage}</Text> : null}
          <Pressable
            style={styles.button}
            onPress={handleCreateAccount}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Text>
          </Pressable>
          <Link href="/login" asChild>
            <Pressable style={styles.navigationLink}>
              <Text style={styles.navigationText}>
                Already have an account? <Text style={styles.navigationAction}>Log In</Text>
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type PasswordFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  error: string;
  isVisible: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
};

function PasswordField({
  label, placeholder, value, error, isVisible, onToggle, onChange,
}: PasswordFieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.passwordContainer, error ? styles.inputError : null]}>
        <TextInput
          style={styles.passwordInput}
          placeholder={placeholder}
          placeholderTextColor="#7d8790"
          secureTextEntry={!isVisible}
          value={value}
          onChangeText={onChange}
        />
        <Pressable style={styles.toggleButton} onPress={onToggle} hitSlop={8}>
          <Text style={styles.toggleText}>{isVisible ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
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
