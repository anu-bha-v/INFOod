import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BrandLogo } from './src/components/BrandLogo';
import { PacketScanIcon } from './src/components/PacketScanIcon';
import { TutorialOverlay } from './src/components/TutorialOverlay';
import { getT } from './src/i18n/translations';
import { AuthLoginScreen } from './src/screens/AuthLoginScreen';
import { AuthSignupScreen } from './src/screens/AuthSignupScreen';
import { HealthModeScreen } from './src/screens/HealthModeScreen';
import { HelpScreen } from './src/screens/HelpScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LanguageWelcomeScreen } from './src/screens/LanguageWelcomeScreen';
import { PrivacyPolicyScreen } from './src/screens/PrivacyPolicyScreen';
import { ProductResultScreen } from './src/screens/ProductResultScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useAppStore } from './src/store/useAppStore';
import { useAuthStore } from './src/store/useAuthStore';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { FONTS, NORMAL_THEME, RADII } from './src/theme/tokens';

function RootNavigator() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const isLoadingSession = useAuthStore((s) => s.isLoadingSession);
  const bootstrapSession = useAuthStore((s) => s.bootstrapSession);

  const currentScreen = useAppStore((s) => s.currentScreen);
  const language = useAppStore((s) => s.language);
  const navigate = useAppStore((s) => s.navigate);
  const t = getT(language);

  const [authView, setAuthView] = useState<'welcome' | 'signup' | 'login' | 'privacy'>('welcome');

  // Animated bottom nav indicator & spring bounce
  const isProfileGroup = ['Profile', 'Settings', 'History', 'Help', 'Privacy'].includes(currentScreen);
  const activeTabIdx = currentScreen === 'Scanner' ? 1 : isProfileGroup ? 2 : 0;
  const indicatorAnim = useRef(new Animated.Value(activeTabIdx)).current;
  const scaleAnims = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  useEffect(() => {
    void bootstrapSession();
  }, [bootstrapSession]);

  useEffect(() => {
    if (!user) {
      setAuthView('welcome');
      navigate('Home');
    }
  }, [user, navigate]);

  useEffect(() => {
    Animated.spring(indicatorAnim, {
      toValue: activeTabIdx,
      tension: 140,
      friction: 15,
      useNativeDriver: false,
    }).start();

    scaleAnims.forEach((anim, idx) => {
      Animated.spring(anim, {
        toValue: idx === activeTabIdx ? 1.08 : 1,
        tension: 160,
        friction: 10,
        useNativeDriver: true,
      }).start();
    });
  }, [activeTabIdx, indicatorAnim, scaleAnims]);

  if (isLoadingSession) {
    return (
      <SafeAreaView style={[styles.splash, { backgroundColor: theme.background }]}>
        <BrandLogo size={72} showWordmark showTagline taglineText={t.tagline} />
        <ActivityIndicator color={theme.primary} size="large" style={{ marginTop: 22 }} />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <StatusBar style="dark" />
        {authView === 'privacy' ? (
          <PrivacyPolicyScreen onBack={() => setAuthView('welcome')} />
        ) : authView === 'signup' ? (
          <AuthSignupScreen onBack={() => setAuthView('welcome')} />
        ) : authView === 'login' ? (
          <AuthLoginScreen onBack={() => setAuthView('welcome')} />
        ) : (
          <LanguageWelcomeScreen
            onCreateAccount={() => setAuthView('signup')}
            onLogin={() => setAuthView('login')}
            onPrivacy={() => setAuthView('privacy')}
          />
        )}
      </SafeAreaView>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Scanner':
        return <ScannerScreen />;
      case 'Result':
        return <ProductResultScreen />;
      case 'Health':
        return <HealthModeScreen />;
      case 'History':
        return <HistoryScreen />;
      case 'Profile':
        return <ProfileScreen />;
      case 'Settings':
        return <SettingsScreen />;
      case 'Help':
        return <HelpScreen />;
      case 'Privacy':
        return <PrivacyPolicyScreen onBack={() => navigate('Help')} />;
      case 'Home':
      default:
        return <HomeScreen />;
    }
  };

  const indicatorLeft = indicatorAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: ['3%', '36.3%', '69.6%'],
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style="dark" />
      <TutorialOverlay />
      <View style={{ flex: 1 }}>{renderScreen()}</View>

      {/* Animated 3-Tab Bottom Navigation: Home | Scanner | Profile */}
      <View style={[styles.bottomBar, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <Animated.View
          style={[
            styles.navPill,
            {
              left: indicatorLeft,
              backgroundColor: theme.primarySoft,
            },
          ]}
        />

        <Pressable
          onPress={() => navigate('Home')}
          style={styles.tabItem}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTabIdx === 0 }}
        >
          <Animated.View style={{ alignItems: 'center', transform: [{ scale: scaleAnims[0] }] }}>
            <Ionicons
              name={activeTabIdx === 0 ? 'home' : 'home-outline'}
              size={25}
              color={activeTabIdx === 0 ? theme.primary : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTabIdx === 0 ? theme.primary : theme.textSecondary },
              ]}
            >
              {t.navHome}
            </Text>
          </Animated.View>
        </Pressable>

        <Pressable
          onPress={() => navigate('Scanner')}
          style={styles.tabItem}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTabIdx === 1 }}
        >
          <Animated.View style={{ alignItems: 'center', transform: [{ scale: scaleAnims[1] }] }}>
            <PacketScanIcon
              size={26}
              color={activeTabIdx === 1 ? theme.primary : theme.textSecondary}
              innerColor={theme.white}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTabIdx === 1 ? theme.primary : theme.textSecondary },
              ]}
            >
              {t.navScanner}
            </Text>
          </Animated.View>
        </Pressable>

        <Pressable
          onPress={() => navigate('Profile')}
          style={styles.tabItem}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTabIdx === 2 }}
        >
          <Animated.View style={{ alignItems: 'center', transform: [{ scale: scaleAnims[2] }] }}>
            <Ionicons
              name={activeTabIdx === 2 ? 'person' : 'person-outline'}
              size={25}
              color={activeTabIdx === 2 ? theme.primary : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTabIdx === 2 ? theme.primary : theme.textSecondary },
              ]}
            >
              {t.navProfile}
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={NORMAL_THEME.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: NORMAL_THEME.background },
  bottomBar: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 72,
  },
  navPill: {
    position: 'absolute',
    top: 8,
    bottom: 8,
    width: '27.4%',
    borderRadius: RADII.pill,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
  },
});
