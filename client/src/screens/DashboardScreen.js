import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import ErrorMessage from '../components/common/ErrorMessage';
import useAuth from '../hooks/useAuth';
import { getProtectedProfile } from '../services/authService';
import { isUnauthorizedError } from '../utils/errorHandler';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/* Pulsing placeholder used while loading */
function Skeleton({ style }) {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return <Animated.View style={[styles.skeleton, style, { opacity: pulse }]} />;
}

/* Pressable with a small scale-down effect */
function ScalePressable({ children, style, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (to) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  return (
    <Pressable onPressIn={() => animate(0.96)} onPressOut={() => animate(1)} {...rest}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

function Tile({ icon, label, value, accent, loading }) {
  return (
    <View style={[styles.tile, accent && styles.tileAccent]}>
      <View style={[styles.tileIcon, accent && styles.tileIconAccent]}>
        <Text style={styles.tileIconText}>{icon}</Text>
      </View>
      <View style={styles.tileBody}>
        <Text style={[styles.tileLabel, accent && styles.tileLabelAccent]}>{label}</Text>
        {loading ? (
          <Skeleton style={styles.tileSkeleton} />
        ) : (
          <Text style={[styles.tileValue, accent && styles.tileValueAccent]} numberOfLines={1}>
            {value}
          </Text>
        )}
      </View>
    </View>
  );
}

function DetailRow({ label, children, last }) {
  return (
    <View style={[styles.detailRow, !last && styles.detailRowDivider]}>
      <Text style={styles.detailLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function DashboardScreen() {
  const { user, logout, restoreAuthentication } = useAuth();
  const [profile, setProfile] = useState(user);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start();
  }, [enter]);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const protectedProfile = await getProtectedProfile();
      setProfile(protectedProfile);
    } catch (loadError) {
      if (isUnauthorizedError(loadError)) {
        await restoreAuthentication();
        setError('Your session has expired. Please sign in again.');
        return;
      }

      setError(loadError?.response?.data?.error || loadError.message);
    } finally {
      setIsLoading(false);
    }
  }, [restoreAuthentication]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleConfirmSignOut() {
    setConfirmVisible(false);
    await logout();
  }

  const showSkeleton = isLoading && !profile;
  const initial = (profile?.name || profile?.email || '?').trim().charAt(0).toUpperCase();
  const firstName = profile?.name ? profile.name.split(' ')[0] : '';
  const domain = profile?.email ? `@${profile.email.split('@')[1]}` : '-';

  const animatedStyle = {
    flex: 1,
    opacity: enter,
    transform: [
      {
        translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] })
      }
    ]
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#eef1f7" />

      {/* Fixed layout: no scrolling, everything fits on one screen */}
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>HB+</Text>
            </View>
            <Text style={styles.brandText}>Workspace</Text>
          </View>
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            onPress={() => setConfirmVisible(true)}
            style={styles.signOutButton}
          >
            <Text style={styles.signOutText}>Sign out</Text>
          </ScalePressable>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroGlowOne} />
          <View style={styles.heroGlowTwo} />

          <View style={styles.heroRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{showSkeleton ? '·' : initial}</Text>
            </View>
            <View style={styles.heroText}>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              {showSkeleton ? (
                <Skeleton style={styles.heroSkeleton} />
              ) : (
                <Text style={styles.heroName} numberOfLines={1}>
                  {firstName || 'Welcome'}
                </Text>
              )}
              <Text style={styles.heroEmail} numberOfLines={1}>
                {profile?.email || 'Loading your profile...'}
              </Text>
            </View>
          </View>

          <View style={styles.verifiedPill}>
            <View style={styles.verifiedDot} />
            <Text style={styles.verifiedText}>Verified Google account</Text>
          </View>
        </View>

        {/* Bento tiles */}
        <View style={styles.grid}>
          <Tile
            icon="🛡️"
            label="Role"
            value={profile?.role ? String(profile.role) : '-'}
            accent
            loading={showSkeleton}
          />
          <Tile icon="🏢" label="Domain" value={domain} loading={showSkeleton} />
        </View>
        <View style={styles.grid}>
          <Tile icon="🔐" label="Sign-in" value="Google" />
          <Tile icon="✅" label="Session" value={error ? 'Check' : 'Active'} />
        </View>

        {/* Details card fills remaining space */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>Protected profile</Text>
            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="Refresh profile"
              onPress={loadProfile}
              disabled={isLoading}
              style={[styles.refreshButton, isLoading && styles.disabled]}
            >
              <Text style={styles.refreshText}>{isLoading ? 'Refreshing...' : 'Refresh'}</Text>
            </ScalePressable>
          </View>

          <View style={styles.detailsBody}>
            {showSkeleton ? (
              <>
                <Skeleton style={styles.rowSkeleton} />
                <Skeleton style={styles.rowSkeleton} />
                <Skeleton style={styles.rowSkeleton} />
              </>
            ) : profile ? (
              <>
                <DetailRow label="Full name">
                  <Text style={styles.detailValue} numberOfLines={1} selectable>
                    {profile.name}
                  </Text>
                </DetailRow>
                <DetailRow label="Email">
                  <Text style={styles.detailValue} numberOfLines={1} selectable>
                    {profile.email}
                  </Text>
                </DetailRow>
                <DetailRow label="Role" last>
                  <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>{profile.role}</Text>
                  </View>
                </DetailRow>
              </>
            ) : null}
          </View>

          <ErrorMessage message={error} />
        </View>
      </Animated.View>

      {/* Sign-out confirmation sheet */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setConfirmVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetIcon}>
              <Text style={styles.sheetIconText}>👋</Text>
            </View>
            <Text style={styles.sheetTitle}>Sign out?</Text>
            <Text style={styles.sheetText}>
              You will need to sign in again with your Google account.
            </Text>
            <View style={styles.sheetActions}>
              <ScalePressable
                accessibilityRole="button"
                onPress={() => setConfirmVisible(false)}
                style={[styles.sheetButton, styles.sheetCancel]}
              >
                <Text style={styles.sheetCancelText}>Stay</Text>
              </ScalePressable>
              <ScalePressable
                accessibilityRole="button"
                onPress={handleConfirmSignOut}
                style={[styles.sheetButton, styles.sheetConfirm]}
              >
                <Text style={styles.sheetConfirmText}>Sign out</Text>
              </ScalePressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#172033',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 }
  },
  android: { elevation: 2 },
  default: { boxShadow: '0 5px 14px rgba(23,32,51,0.07)' }
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eef1f7',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: 18
  },

  /* Top bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  logo: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#2457c5'
  },
  logoText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800'
  },
  brandText: {
    marginLeft: 10,
    color: '#172033',
    fontSize: 17,
    fontWeight: '800'
  },
  signOutButton: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dfe3ec'
  },
  signOutText: {
    color: '#293449',
    fontSize: 13,
    fontWeight: '700'
  },

  /* Hero */
  hero: {
    overflow: 'hidden',
    padding: 20,
    marginBottom: 12,
    borderRadius: 26,
    backgroundColor: '#0f1b3d'
  },
  heroGlowOne: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#2457c5',
    opacity: 0.55
  },
  heroGlowTwo: {
    position: 'absolute',
    bottom: -80,
    left: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#6b4de6',
    opacity: 0.3
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  heroText: {
    flex: 1,
    marginLeft: 16
  },
  avatar: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)'
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800'
  },
  greeting: {
    color: '#b9c6e8',
    fontSize: 13,
    fontWeight: '600'
  },
  heroName: {
    marginTop: 2,
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800'
  },
  heroSkeleton: {
    width: 130,
    height: 28,
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.25)'
  },
  heroEmail: {
    marginTop: 3,
    color: '#9fb0d9',
    fontSize: 13
  },
  verifiedPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)'
  },
  verifiedDot: {
    width: 7,
    height: 7,
    marginRight: 7,
    borderRadius: 4,
    backgroundColor: '#3ddc84'
  },
  verifiedText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700'
  },

  /* Tiles */
  grid: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    ...cardShadow
  },
  tileAccent: {
    backgroundColor: '#2457c5'
  },
  tileIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#eef3ff'
  },
  tileIconAccent: {
    backgroundColor: 'rgba(255,255,255,0.2)'
  },
  tileIconText: {
    fontSize: 17
  },
  tileBody: {
    flex: 1,
    marginLeft: 12
  },
  tileLabel: {
    color: '#697386',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  tileLabelAccent: {
    color: '#c9d8ff'
  },
  tileValue: {
    marginTop: 2,
    color: '#172033',
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'capitalize'
  },
  tileValueAccent: {
    color: '#ffffff'
  },
  tileSkeleton: {
    width: '70%',
    height: 14,
    marginTop: 5
  },

  /* Details */
  detailsCard: {
    flex: 1,
    padding: 18,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    ...cardShadow
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  detailsTitle: {
    color: '#172033',
    fontSize: 17,
    fontWeight: '800'
  },
  refreshButton: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#eef3ff'
  },
  disabled: {
    opacity: 0.6
  },
  refreshText: {
    color: '#2457c5',
    fontSize: 13,
    fontWeight: '700'
  },
  detailsBody: {
    flex: 1,
    justifyContent: 'space-evenly'
  },
  detailRow: {
    paddingVertical: 8
  },
  detailRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#eef0f5'
  },
  detailLabel: {
    color: '#8a94a6',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase'
  },
  detailValue: {
    marginTop: 3,
    color: '#263247',
    fontSize: 15,
    fontWeight: '600'
  },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#eef3ff'
  },
  roleText: {
    color: '#2457c5',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'capitalize'
  },

  /* Skeleton */
  skeleton: {
    borderRadius: 8,
    backgroundColor: 'rgba(120,130,150,0.3)'
  },
  rowSkeleton: {
    width: '100%',
    height: 36
  },

  /* Sign-out sheet */
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15,27,61,0.55)'
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#ffffff'
  },
  sheetIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#eef3ff'
  },
  sheetIconText: {
    fontSize: 26
  },
  sheetTitle: {
    marginTop: 14,
    color: '#172033',
    fontSize: 20,
    fontWeight: '800'
  },
  sheetText: {
    marginTop: 8,
    color: '#4b5565',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center'
  },
  sheetActions: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 22,
    gap: 12
  },
  sheetButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12
  },
  sheetCancel: {
    backgroundColor: '#eef1f7'
  },
  sheetCancelText: {
    color: '#293449',
    fontSize: 15,
    fontWeight: '700'
  },
  sheetConfirm: {
    backgroundColor: '#2457c5'
  },
  sheetConfirmText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700'
  }
});