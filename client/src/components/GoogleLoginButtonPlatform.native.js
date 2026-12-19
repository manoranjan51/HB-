import React, { useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getErrorMessage } from '../utils/errorHandler';
import { signInWithGoogle } from '../services/googleAuth';
import { colors, radius, spacing } from '../theme';

// Official Google "G" logo. For production/offline use, replace with a local file:
// const GOOGLE_LOGO = require('../../assets/google-g.png');
const GOOGLE_LOGO = { uri: 'https://developers.google.com/identity/images/g-logo.png' };

export default function GoogleLoginButtonPlatform({
  disabled,
  onCancelled,
  onError,
  onIdToken
}) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const isDisabled = disabled || isSigningIn;

  async function handlePress() {
    setIsSigningIn(true);

    try {
      const result = await signInWithGoogle();

      if (result.type === 'cancelled') {
        onCancelled();
        return;
      }

      await onIdToken(result.idToken);
    } catch (error) {
      onError(new Error(getErrorMessage(error)));
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Sign in with Google"
      accessibilityState={{ disabled: isDisabled, busy: isSigningIn }}
      disabled={isDisabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed
      ]}
    >
      <View style={styles.iconSlot}>
        {isSigningIn ? (
          <ActivityIndicator size="small" color={colors.text} />
        ) : (
          <Image source={GOOGLE_LOGO} style={styles.logo} resizeMode="contain" />
        )}
      </View>
      <Text style={styles.buttonText}>
        {isSigningIn ? 'Signing in…' : 'Sign in with Google'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1
  },
  disabled: {
    opacity: 0.6
  },
  pressed: {
    backgroundColor: colors.background
  },
  iconSlot: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md
  },
  logo: {
    width: 20,
    height: 20
  },
  buttonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '500',
    fontFamily: Platform.select({ android: 'sans-serif-medium', default: undefined })
  }
});