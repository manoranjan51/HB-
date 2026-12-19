import React from 'react';
import { ActivityIndicator, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, type } from '../../theme';

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={styles.content} accessibilityRole="progressbar" accessibilityLabel={message}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>HB+</Text>
        </View>
        <ActivityIndicator size="small" color={colors.primary} style={styles.spinner} />
        <Text style={styles.message}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl
  },
  logo: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary
  },
  logoText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800'
  },
  spinner: {
    marginTop: spacing.xl
  },
  message: {
    ...type.body,
    marginTop: spacing.md,
    textAlign: 'center'
  }
});