# Client

The client uses Expo as the React Native platform toolchain and React Native
Web for browser rendering. Application logic is plain JavaScript. This phase
adds working authentication services, responsive login/access-denied/dashboard
screens, and protected navigation.

## Structure

- `public/` — static web assets.
- `src/assets/` — application images and icons.
- `src/components/` — reusable UI elements, including platform-specific Google
  sign-in buttons.
- `src/screens/` — login, access-denied, and protected dashboard screens.
- `src/navigation/` — auth/protected navigators plus the top-level navigation
  decision based on authentication state.
- `src/context/` and `src/hooks/` — shared authentication state and hooks.
- `src/services/` — Axios API client, backend auth operations, platform-specific
  Google adapters, and native/web token storage.
- `src/utils/` — small reusable validation and error helpers.
- `src/constants/` — application configuration shared by the client.
- `src/App.js` — root integration preview wrapped in the Google provider and
  authentication context.

## Dependencies

- Expo, React Native, React Native Web, and Expo Metro runtime: Android, iOS,
  and web application runtime and bundling.
- `react-native-nitro-google-signin` and `react-native-nitro-modules`: native
  Google Sign-In, using Android Credential Manager and Google's iOS SDK.
- `@react-oauth/google`: Google's Identity Services sign-in button on the web.
- `expo-dev-client`: development builds that include the native Google SDK;
  native Google sign-in is unavailable in Expo Go.
- `expo-secure-store`: encrypted app token storage on Android and iOS. The
  browser adapter intentionally stores the token in memory only.
- React Navigation native and native-stack: cross-platform navigation, to be
  used for protected flows in a later phase.
- Axios: API requests to the authentication backend.
- `react-native-screens` and `react-native-safe-area-context`: native
  navigation and device safe-area integration.

## Google and API configuration

1. Copy `.env.example` to `.env`. Keep the actual file out of version control.
2. Set `EXPO_PUBLIC_API_URL` to the API URL. Use the development computer's LAN
   address when testing on a physical device.
3. Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` to the Web OAuth client ID created
   for your Google Cloud project. It is a public client identifier, not a
   client secret.
4. For iOS native builds, set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and
   `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` to values from the iOS OAuth client.
   The config plugin registers that URL scheme for the native sign-in redirect.
5. Add the same Web client ID to the server's `GOOGLE_CLIENT_IDS` allowlist.
   Both web and native adapters request ID tokens for that Web client audience.

Android Google Cloud setup must also use the app's Android package name and
debug/release signing-certificate SHA-1 fingerprints. These values and Google
credentials have deliberately not been generated or invented for this project.
The server independently verifies token signature, expiry, audience, verified
email, and the exact `@hbplus.fit` domain.

The web adapter uses Google Identity Services. The native adapter uses Google's
native sign-in SDKs. Native sign-in requires a custom development build; it
does not run in Expo Go. After configuring the OAuth client IDs:

```sh
npx expo prebuild
npx expo run:android
npx expo run:ios
```

For browser development:

```sh
npm run dev:client:web
```

## Session behavior

- On Android and iOS, the application JWT is stored with Expo SecureStore.
- In the browser, it is held in memory only, not localStorage or a cookie.
  Refreshing the browser ends the client session and requires another sign-in.
- On startup, the client restores a native session by asking `GET /api/auth/me`.
- Sign-out calls the backend revocation endpoint and clears local state. If
  the server cannot be reached, local credentials are cleared and the UI
  reports that remote revocation could not be confirmed.

## Navigation behavior

- While session restoration is running, a loading screen is shown.
- Without a valid application session, the app shows the login navigator.
- A verified Google login outside `@hbplus.fit` is handled by the
  access-denied navigator screen.
- With a valid session, the app shows the protected dashboard navigator.
- The dashboard loads `GET /api/users/profile` using the saved Bearer token.
