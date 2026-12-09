import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';

export function AuthLoginScreen({ onBack }: { onBack: () => void }) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);

  const loginWithPassword = useAuthStore((s) => s.loginWithPassword);
  const requestForgotOtp = useAuthStore((s) => s.requestForgotOtp);
  const resetPasswordWithOtp = useAuthStore((s) => s.resetPasswordWithOtp);

  const [mode, setMode] = useState<'login' | 'forgotEmail' | 'forgotReset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [devPreviewOtp, setDevPreviewOtp] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const otpRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!resendAt) {
        setSecondsLeft(0);
        return;
      }
      setSecondsLeft(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    }, 500);
    return () => clearInterval(id);
  }, [resendAt]);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await loginWithPassword(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
      setLoading(false);
    }
  }

  async function handleSendForgotOtp() {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await requestForgotOtp(clean);
      setDevPreviewOtp(res.devPreviewOtp ?? null);
      setResendAt(new Date(res.resendAvailableAt).getTime());
      setPassword('');
      setMode('forgotReset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset code.');
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(idx: number, val: string) {
    const num = val.replace(/\D/g, '');
    if (num.length >= 6) {
      setDigits(num.slice(0, 6).split(''));
      otpRefs.current[5]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = num ? num[num.length - 1] : '';
    setDigits(next);
    if (num && idx < 5) otpRefs.current[idx + 1]?.focus();
  }

  async function handleResetPassword() {
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    if (password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await resetPasswordWithOtp(email, code, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => {
            setError(null);
            if (mode !== 'login') setMode('login');
            else onBack();
          }}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {mode === 'login' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.logIn}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t.emailPlaceholder}
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              />

              <View style={[styles.passWrap, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t.passwordPlaceholder}
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry={!showPass}
                  onSubmitEditing={handleLogin}
                  style={[styles.passInput, { color: theme.text }]}
                />
                <Pressable onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
                  <Ionicons name={showPass ? 'eye-off' : 'eye'} size={22} color={theme.textSecondary} />
                </Pressable>
              </View>

              {error ? <Text style={[styles.err, { color: theme.avoid }]}>{error}</Text> : null}

              <Pressable
                onPress={handleLogin}
                disabled={loading}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{t.logIn}</Text>}
              </Pressable>

              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('forgotEmail');
                }}
                style={{ alignItems: 'center', paddingTop: 6 }}
              >
                <Text style={{ fontSize: 16, fontFamily: FONTS.semiBold, color: theme.primary }}>
                  {t.forgotPassword}
                </Text>
              </Pressable>
            </>
          )}

          {mode === 'forgotEmail' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.forgotPassword}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t.emailPlaceholder}
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              />
              {error ? <Text style={[styles.err, { color: theme.avoid }]}>{error}</Text> : null}
              <Pressable
                onPress={handleSendForgotOtp}
                disabled={loading}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{t.continueBtn}</Text>}
              </Pressable>
            </>
          )}

          {mode === 'forgotReset' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.resetPasswordBtn}</Text>
              {devPreviewOtp ? (
                <Pressable
                  onPress={() => setDigits(devPreviewOtp.split(''))}
                  style={[styles.devPill, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}
                >
                  <Text style={{ color: theme.text, fontSize: 14, fontFamily: FONTS.semiBold }}>
                    Demo OTP: {devPreviewOtp} (tap to fill)
                  </Text>
                </Pressable>
              ) : null}

              <View style={styles.otpRow}>
                {digits.map((d, i) => (
                  <TextInput
                    key={i}
                    ref={(el) => {
                      otpRefs.current[i] = el;
                    }}
                    value={d}
                    onChangeText={(v) => handleOtpChange(i, v)}
                    keyboardType="number-pad"
                    maxLength={6}
                    style={[
                      styles.otpBox,
                      {
                        backgroundColor: theme.background,
                        borderColor: d ? theme.primary : theme.border,
                        color: theme.text,
                      },
                    ]}
                  />
                ))}
              </View>

              <View style={[styles.passWrap, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t.passwordPlaceholder}
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry={!showPass}
                  style={[styles.passInput, { color: theme.text }]}
                />
                <Pressable onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
                  <Ionicons name={showPass ? 'eye-off' : 'eye'} size={22} color={theme.textSecondary} />
                </Pressable>
              </View>

              {error ? <Text style={[styles.err, { color: theme.avoid }]}>{error}</Text> : null}

              <Pressable
                onPress={handleResetPassword}
                disabled={loading}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>{t.resetPasswordBtn}</Text>
                )}
              </Pressable>

              <Pressable onPress={handleSendForgotOtp} disabled={secondsLeft > 0} style={{ alignItems: 'center' }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontFamily: FONTS.semiBold,
                    color: secondsLeft > 0 ? theme.textSecondary : theme.primary,
                  }}
                >
                  {secondsLeft > 0 ? `${t.resendOtp} (${secondsLeft}s)` : t.resendOtp}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    gap: 16,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 22,
    gap: 16,
  },
  title: { fontSize: 22, fontFamily: FONTS.heading },
  input: {
    height: 54,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: FONTS.body,
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingLeft: 16,
    paddingRight: 8,
  },
  passInput: { flex: 1, fontSize: 16, fontFamily: FONTS.body },
  eyeBtn: { padding: 10 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  otpBox: {
    flex: 1,
    minWidth: 0,
    maxWidth: 54,
    height: 56,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 22,
    fontFamily: FONTS.heading,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}),
  },
  devPill: {
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  err: { fontSize: 15, fontFamily: FONTS.bodySemiBold },
  primaryBtn: {
    height: 56,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#FFFFFF', fontSize: 18, fontFamily: FONTS.heading },
});
