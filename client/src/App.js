import React from 'react';
import { AuthProvider } from './context/AuthContext';
import GoogleAuthProvider from './services/GoogleAuthProvider';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  return (
    <GoogleAuthProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </GoogleAuthProvider>
  );
}
