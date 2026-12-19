import React from 'react';
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import useAuth from '../hooks/useAuth';

export default function AccessDeniedScreen() {
  const { clearAccessDenied, logout } = useAuth();

  async function handleReturnToSignIn() {
    await logout();
    clearAccessDenied();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>🔒</Text>
        </View>

        <View style={styles.codePill}>
          <Text style={styles.code}>403</Text>
        </View>

        <Text style={styles.title}>Access denied</Text>
        <Text style={styles.description}>
          This application is restricted to verified Google accounts with the exact
          email domain below.
        </Text>

        <View style={styles.domainBox}>
          <Text style={styles.domainLabel}>ALLOWED DOMAIN</Text>
          <Text style={styles.domain}>@hbplus.fit</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleReturnToSignIn}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Return to sign in</Text>
        </Pressable>

        <Text style={styles.hint}>
          Try again with your company account, or contact your administrator.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f4f6fa'
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e7eaf0',
    ...Platform.select({
      ios: {
        shadowColor: '#172033',
        shadowOpacity: 0.08,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 }
      },
      android: { elevation: 4 },
      default: { boxShadow: '0 10px 24px rgba(23,32,51,0.08)' }
    })
  },
  iconWrap: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 38,
    backgroundColor: '#fdecea'
  },
  icon: {
    fontSize: 34
  },
  codePill: {
    marginTop: 18,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#fdecea'
  },
  code: {
    color: '#b42318',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1
  },
  title: {
    marginTop: 12,
    color: '#172033',
    fontSize: 28,
    fontWeight: '800'
  },
  description: {
    marginTop: 12,
    color: '#4b5565',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center'
  },
  domainBox: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#f8f9fc',
    borderWidth: 1,
    borderColor: '#e7eaf0'
  },
  domainLabel: {
    color: '#697386',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1
  },
  domain: {
    marginTop: 4,
    color: '#2457c5',
    fontSize: 20,
    fontWeight: '800'
  },
  button: {
    width: '100%',
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#2457c5'
  },
  pressed: {
    opacity: 0.85
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700'
  },
  hint: {
    marginTop: 16,
    color: '#8a94a6',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center'
  }
});