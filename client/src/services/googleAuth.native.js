import { Platform } from 'react-native';
import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse
} from 'react-native-nitro-google-signin';
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '../constants/config';

let isConfigured = false;

function configureGoogleSignIn() {
  if (isConfigured) {
    return;
  }

  if (!GOOGLE_WEB_CLIENT_ID) {
    throw new Error(
      'Google sign-in is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in client/.env.'
    );
  }

  if (Platform.OS === 'ios' && !GOOGLE_IOS_CLIENT_ID) {
    throw new Error(
      'Google sign-in is not configured for iOS. Set EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID in client/.env.'
    );
  }

  GoogleOneTapSignIn.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    ...(GOOGLE_IOS_CLIENT_ID ? { iosClientId: GOOGLE_IOS_CLIENT_ID } : {})
  });
  isConfigured = true;
}

function getIdToken(response) {
  if (!isSuccessResponse(response) || !response.data.idToken) {
    throw new Error('Google did not return an ID token. Please try again.');
  }

  return response.data.idToken;
}

export async function signInWithGoogle() {
  configureGoogleSignIn();

  if (Platform.OS === 'android') {
    await GoogleOneTapSignIn.checkPlayServices();
  }

  let response = await GoogleOneTapSignIn.signIn();

  if (isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleOneTapSignIn.createAccount();
  }

  if (isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleOneTapSignIn.presentExplicitSignIn();
  }

  if (isCancelledResponse(response)) {
    return { type: 'cancelled' };
  }

  return { type: 'success', idToken: getIdToken(response) };
}

export async function signOutFromGoogle() {
  configureGoogleSignIn();
  await GoogleOneTapSignIn.signOut();
}
