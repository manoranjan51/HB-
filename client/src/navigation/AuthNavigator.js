import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccessDeniedScreen from '../screens/AccessDeniedScreen';
import LoginScreen from '../screens/LoginScreen';

const Stack = createNativeStackNavigator();

export default function AuthNavigator({ accessDenied = false }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {accessDenied ? (
        <Stack.Screen name="AccessDenied" component={AccessDeniedScreen} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
