# HB+ Cross-Platform Authentication

A JavaScript monorepo for an Android, iOS, and web application that uses
Google sign-in and restricts access to verified `@hbplus.fit` accounts.

The client provides the interface and sends Google's ID token to the API. The
Express server verifies that token and enforces the email-domain rule itself;
client-side checks are never treated as authorization.

## Features

- React Native application with React Native Web and Expo tooling.
- Google sign-in adapters for web and native builds.
- Backend verification of Google ID tokens, including signature, audience,
  expiry, verified email, and exact `@hbplus.fit` domain.
- MongoDB user records and application JWT sessions.
- Protected profile API and database-backed user/admin authorization.
- Separate frontend and backend workspaces with environment-based
  configuration.

## Technology choices

- **React Native + React Native Web** share UI and application logic across
  mobile and browser targets. Expo provides the development and bundling
  workflow.
- **Express** exposes a small REST API and keeps authentication rules at the
  server trust boundary.
- **Mongoose + MongoDB** persist users and revoked JWT identifiers.
- **Google OAuth** establishes the user's identity. The backend verifies the
  Google ID token; the browser or device never supplies an email as proof.
- **JWT** represents the application's session after successful Google
  verification. This is separate from the Google ID token.
- **React Context and hooks** share authentication state across screens;
  Axios centralizes API calls.

Firebase and Supabase are not used.

## Repository layout

```text
client/
  public/                 Static web assets
  src/
    components/           Shared and platform-specific UI
    constants/            Client configuration
    context/              Authentication state provider
    hooks/                Reusable React hooks
    navigation/           Authenticated and protected navigation
    screens/              Login, dashboard, and access-denied screens
    services/             API, Google sign-in, and token-storage adapters
    utils/                Client validation and error helpers
  .env.example            Client configuration template
  app.config.js           Expo native configuration
server/
  config/                 MongoDB connection
  controllers/            Request handling
  middleware/             Authentication, role, and error middleware
  models/                 Mongoose models
  routes/                 REST endpoint definitions
  services/               Google token verification
  tests/                  Backend tests
  utils/                  Domain and JWT helpers
  .env.example            Server configuration template
  app.js                  Express app and middleware
  server.js               Database connection and API startup
scripts/                  Trusted server-side admin utilities
```

`client/android/` is the generated native Android project used by custom
development builds. Expo Go does not include the native Google sign-in module.

## Requirements

- Node.js `^22.13.0`, `^24.3.0`, `^26.0.0`, or `>=27.0.0`
- npm 10 or newer
- MongoDB: local instance or an Atlas cluster
- Google OAuth client IDs for the platforms you intend to run

Use a Node.js version supported by the installed Expo and React Native
dependencies. Node.js 23 is outside the configured support range.

## Setup

From the repository root, install the workspaces and create local environment
files:

```powershell
npm install
Copy-Item client\.env.example client\.env
Copy-Item server\.env.example server\.env
```

Edit the local `.env` files; never commit them. Both `.env.example` files are
templates and must be filled with your own development configuration.

### Client settings

In `client/.env`:

- `EXPO_PUBLIC_API_URL`: API origin. Use `http://localhost:5000` for a web
  browser on the same computer. A physical phone needs the computer's LAN IP
  address instead of `localhost`.
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`: Google OAuth Web client ID.
- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and
  `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`: iOS OAuth client configuration for a
  native iOS build.

Client-prefixed `EXPO_PUBLIC_` values are included in the client bundle. Do not
put a client secret or other private credential in them.

### Server settings

In `server/.env`:

- `MONGODB_URI`: local MongoDB or Atlas connection string.
- `JWT_SECRET`: generate a private random value of at least 32 bytes. For
  example, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
  locally and place the output in `server/.env`.
- `GOOGLE_CLIENT_IDS`: comma-separated allowed Google client IDs. Include the
  Web client ID used by the frontend and any native client IDs required by
  your Google configuration.
- `CLIENT_ORIGINS`: comma-separated exact browser origins allowed by CORS.
  For local web development, include `http://localhost:8081`.
- `PORT`: API port; defaults to `5000`.

The server does not start unless it can connect to MongoDB and initialize its
indexes. For Atlas, ensure the cluster is active, your current IP is allowed
in Atlas Network Access, and your network permits outbound TCP port 27017.

## Run locally

Open separate terminals at the repository root.

Start the API:

```powershell
npm run dev:server
```

Start the browser app:

```powershell
npm run dev:client:web
```

The web app is served at `http://localhost:8081`. The API health endpoint is
`http://localhost:5000/api/health`.

For Expo's native development server, use:

```powershell
npm run dev:client
```

**Native authentication note:** Android/iOS Google sign-in uses native
modules, so it requires an Expo development build containing those modules.
It cannot run in the standard Expo Go app. Web sign-in can be tested using the
web command above. iOS native builds require macOS and Xcode; Android native
builds require the Android SDK and a configured development environment.

For a physical device, configure `EXPO_PUBLIC_API_URL` with the development
computer's LAN address and ensure the device can reach that address.

## Authentication and authorization flow

1. The user signs in with Google using the platform-specific client adapter.
2. The client sends the returned Google ID token to `POST /api/auth/google`.
3. The server verifies the token with Google's official verification library,
   including signature, audience, and expiration.
4. The server checks `email_verified` and requires the exact email domain
   `hbplus.fit`. Subdomains and look-alike domains are rejected.
5. Only after these checks does the server find or create the MongoDB user and
   issue the application's JWT.
6. Protected API requests send that JWT as a Bearer token. Middleware verifies
   it and loads the user's current database record before allowing access.
7. Logout revokes the current JWT identifier in MongoDB; a TTL index expires
   that revocation entry after the token itself can no longer be valid.

The default user role is `user`. Public requests cannot assign or change roles.
Administrators are promoted only through the trusted server-side command:

```powershell
npm run admin:promote -- employee@hbplus.fit
```

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check API availability |
| `POST` | `/api/auth/google` | Verify a Google ID token and create an application session |
| `GET` | `/api/auth/me` | Return the current authenticated user |
| `POST` | `/api/auth/logout` | Revoke the current application session |
| `GET` | `/api/users/profile` | Return the authenticated user's profile |
| `GET` | `/api/users` | List users; administrator role required |

## Session storage

- In web, the application JWT is held in memory. Refreshing the page ends the
  client session and requires another sign-in.
- In native builds, the application JWT is stored using Expo SecureStore.
- Logout clears local session state and requests server-side token revocation.

## Tests

Run the backend test suite from the repository root:

```powershell
npm test
```

Run a focused domain-validation test:

```powershell
node --test server\tests\domainValidator.test.js
```

Tests for live Google verification, MongoDB Atlas connectivity, and native
device sign-in require the corresponding external configuration and are not
replaced by unit tests.

## Interview walkthrough

- **Why separate client and server?** The client owns presentation; the server
  owns identity verification, domain policy, data access, and authorization.
- **How does Google login work?** Google returns a signed ID token, which the
  backend verifies before creating its own application session.
- **Why check the domain on the backend?** Frontend checks can be bypassed.
  Server verification and model validation prevent an unauthorized domain
  from being authenticated or stored.
- **Why MongoDB and Mongoose?** They persist user records with schema-level
  validation, unique identity indexes, timestamps, and role defaults.
- **Why use an application JWT?** It provides a short-lived API session
  separate from Google's identity token; middleware validates each request.
- **How are protected screens and APIs different?** Client navigation improves
  user experience, but API middleware independently enforces access control.
- **How is admin access protected?** Role changes are not accepted from users;
  promotion is a trusted server-side operation.

## Security reminders

- Never commit `.env` files, Google client secrets, MongoDB credentials, or
  production JWT secrets.
- Restrict Atlas network access to trusted IP addresses.
- Use HTTPS for deployed web and API origins.
- Keep CORS origins exact and limited to the application's real origins.
- Keep Google client IDs in the server allowlist aligned with configured
  clients; never use a manually submitted email as authentication evidence.
