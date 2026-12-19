import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { GOOGLE_WEB_CLIENT_ID } from '../constants/config';

export default function GoogleLoginButtonPlatform({
  disabled,
  onCancelled,
  onError,
  onIdToken
}) {
  if (!GOOGLE_WEB_CLIENT_ID) {
    return (
      <button type="button" disabled>
        Configure Google sign-in to continue
      </button>
    );
  }

  if (disabled) {
    return (
      <button type="button" disabled>
        Signing in...
      </button>
    );
  }

  return (
    <GoogleLogin
      onSuccess={async (response) => {
        if (!response.credential) {
          onError(new Error('Google did not return an ID token. Please try again.'));
          return;
        }

        await onIdToken(response.credential);
      }}
      onError={() => onError(new Error('Google sign-in failed. Please try again.'))}
      useOneTap={false}
      type="standard"
      theme="outline"
      size="large"
      text="signin_with"
      shape="rectangular"
    />
  );
}
