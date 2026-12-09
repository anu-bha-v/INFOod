import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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

export function AuthSignupScreen({ onBack }: { onBack: () => void }) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);

  const requestSignupOtp = useAuthStore((s) => s.requestSignupOtp);
  const verifySignupOtp = useAuthStore((s) => s.verifySignupOtp);
  const completeSignup = useAuthStore((s) => s.completeSignup);

  const [step, setStep] = useState<'email' | 'otp' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [signupToken, setSignupToken] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [devPreviewOtp, setDevPreviewOtp] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState<number>(0);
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

  async function handleSendOtp() {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await requestSignupOtp(clean);
      setDevPreviewOtp(res.devPreviewOtp ?? null);
      setResendAt(new Date(res.resendAvailableAt).getTime());
      setStep('otp');
      setTimeout(() => otpRefs.current[0]?.focus(), 150);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send code.');
    } finally {
      setLoading(false);
    }
  }

  const submitOtp = useCallback(
    async (code: string) => {
      if (loading || code.length !== 6) return;
      setLoading(true);
      setError(null);
      try {
        const token = await verifySignupOtp(email, code);
        setSignupToken(token);
        setStep('password');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Wrong code.');
      } finally {
        setLoading(false);
      }
    },
    [email, loading, verifySignupOtp]
  );

  function handleOtpChange(idx: number, val: string) {
    const num = val.replace(/\D/g, '');
    if (num.length >= 6) {
      const six = num.slice(0, 6).split('');
      setDigits(six);
      otpRefs.current[5]?.focus();
      void submitOtp(six.join(''));
      return;
    }
    const next = [...digits];
    if (!num) {
      next[idx] = '';
      setDigits(next);
      return;
    }
    next[idx] = num[num.length - 1];
    setDigits(next);
    setError(null);
    if (idx < 5) otpRefs.current[idx + 1]?.focus();
    const joined = next.join('');
    if (joined.length === 6 && !next.includes('')) {
      void submitOtp(joined);
    }
  }

  function handleOtpKeyPress(idx: number, key: string) {
    if (key === 'Backspace' && !digits[idx] && idx > 0) {
      const next = [...digits];
      next[idx - 1] = '';
      setDigits(next);
      otpRefs.current[idx - 1]?.focus();
    }
  }

  async function handleCompleteSignup() {
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await completeSignup({
        signupToken,
        password,
        name: name.trim(),
        preferredLanguage: language,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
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
            if (step === 'otp') setStep('email');
            else onBack();
          }}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {step === 'email' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.createAccount}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t.emailPlaceholder}
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                onSubmitEditing={handleSendOtp}
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              />
              {error ? <Text style={[styles.err, { color: theme.avoid }]}>{error}</Text> : null}
              <Pressable
                onPress={handleSendOtp}
                disabled={loading}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{t.continueBtn}</Text>}
              </Pressable>
            </>
          )}

          {step === 'otp' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.enterOtpTitle}</Text>
              <Text style={[styles.sub, { color: theme.textSecondary }]}>{email}</Text>

              {devPreviewOtp ? (
                <Pressable
                  onPress={() => handleOtpChange(0, devPreviewOtp)}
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
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(i, nativeEvent.key)}
                    keyboardType="number-pad"
                    maxLength={6}
                    selectTextOnFocus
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

              {error ? <Text style={[styles.err, { color: theme.avoid }]}>{error}</Text> : null}
              {loading ? <ActivityIndicator color={theme.primary} /> : null}

              <Pressable
                onPress={handleSendOtp}
                disabled={secondsLeft > 0 || loading}
                style={{ alignItems: 'center', paddingTop: 6 }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: FONTS.semiBold,
                    color: secondsLeft > 0 ? theme.textSecondary : theme.primary,
                  }}
                >
                  {secondsLeft > 0 ? `${t.resendOtp} (${secondsLeft}s)` : t.resendOtp}
                </Text>
              </Pressable>
            </>
          )}

          {step === 'password' && (
            <>
              <Text style={[styles.title, { color: theme.text }]}>{t.createPasswordTitle}</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={t.namePlaceholder}
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              />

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
                onPress={handleCompleteSignup}
                disabled={loading}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>{t.createAccountBtn}</Text>
                )}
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
  sub: { fontSize: 16, fontFamily: FONTS.body },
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
