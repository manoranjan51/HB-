import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import LoadingScreen from '../components/common/LoadingScreen';
import useAuth from '../hooks/useAuth';
import AuthNavigator from './AuthNavigator';
import ProtectedNavigator from './ProtectedNavigator';

export default function AppNavigator() {
  const { user, isLoading, accessDenied } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Restoring your session..." />;
  }

  return (
    <NavigationContainer>
      {user ? (
        <ProtectedNavigator />
      ) : (
        <AuthNavigator accessDenied={accessDenied} />
      )}
    </NavigationContainer>
  );
}
