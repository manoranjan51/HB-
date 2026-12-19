import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import GoogleLoginButton from '../components/GoogleLoginButton';
import ErrorMessage from '../components/common/ErrorMessage';
import useAuth from '../hooks/useAuth';

export default function LoginScreen() {
  const { login, error, clearError, reportError } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function handleIdToken(idToken) {
    setIsSigningIn(true);

    try {
      await login(idToken);
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#0f1b3d" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.brand}>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>HB+</Text>
          </View>
          <Text style={styles.eyebrow}>HB+ WORKSPACE</Text>
          <Text style={styles.tagline}>Everything your team needs, in one place.</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.description}>
            Sign in with your verified Google account to continue.
          </Text>

          <View style={styles.domainChip}>
            <View style={styles.dot} />
            <Text style={styles.domainText}>Only @hbplus.fit accounts are allowed</Text>
          </View>

          <View style={styles.buttonContainer}>
            <GoogleLoginButton
              disabled={isSigningIn}
              onIdToken={handleIdToken}
              onCancelled={() => clearError()}
              onError={(signInError) => reportError(signInError.message)}
            />
          </View>

          <ErrorMessage message={error} />
        </View>

        <Text style={styles.footer}>
          By signing in you agree to your organization&apos;s access policy.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0f1b3d'
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24
  },
  brand: {
    alignItems: 'center',
    marginBottom: 28
  },
  logoMark: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#2457c5',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)'
  },
  logoText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  eyebrow: {
    marginTop: 18,
    color: '#9db8f5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2
  },
  tagline: {
    marginTop: 8,
    maxWidth: 280,
    color: '#c7d2ea',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center'
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 }
      },
      android: { elevation: 10 },
      default: { boxShadow: '0 12px 32px rgba(0,0,0,0.25)' }
    })
  },
  title: {
    color: '#172033',
    fontSize: 28,
    fontWeight: '800'
  },
  description: {
    marginTop: 10,
    maxWidth: 320,
    color: '#4b5565',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center'
  },
  domainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#eef3ff'
  },
  dot: {
    width: 8,
    height: 8,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: '#2457c5'
  },
  domainText: {
    color: '#2457c5',
    fontSize: 13,
    fontWeight: '700'
  },
  buttonContainer: {
    width: '100%',
    marginTop: 24
  },
  footer: {
    marginTop: 24,
    maxWidth: 300,
    color: '#8d9cc0',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center'
  }
});