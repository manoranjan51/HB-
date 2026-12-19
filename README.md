# Cross-platform Auth

A JavaScript monorepo scaffold for an Android, iOS, and web application using
React Native, React Native Web, and an Express REST API.

## Architecture

- `client/` contains the cross-platform React Native application. Expo is used
  as the platform toolchain so the same JavaScript app can target native
  Android/iOS and React Native Web without maintaining separate bundlers.
- `server/` contains the independently runnable Express API. The API is the
  trust boundary: future authentication and authorization decisions will be
  made and enforced on the server, not by the client.
- The root npm workspace provides one dependency installation and scripts for
  starting each application independently.

The server exposes a health check and authentication/profile API routes.
Google verification, company-domain enforcement, JWT sessions, and protected
routes are implemented server-side. The client now includes platform-specific
Google sign-in, authentication state, Axios services, platform-specific
session token storage, responsive login/dashboard screens, access-denied UI,
and protected React Navigation routing.
The server also has database-backed user/admin role middleware and a trusted
CLI for promoting an existing allowed-domain account.
Phase 7 adds a Node test baseline, Playwright browser specs, and a CI workflow.
The runtime validation report records startup and environment blockers honestly.

The backend package includes Express for the REST API, CORS and Helmet for
cross-origin policy and security headers, and dotenv for local configuration.
Mongoose, Google's authentication library, and jsonwebtoken are present for
their planned phases but are not used by the Phase 1 server.

## Requirements

- Node.js `^22.13.0`, `^24.3.0`, `^26.0.0`, or `>=27.0.0` (supported by the selected Expo/React Native toolchain)
- npm 10 or newer

## Setup

From the repository root:

```sh
npm install
```

Copy `client/.env.example` to `client/.env` and `server/.env.example` to
`server/.env`. The examples contain local development settings, not secrets.

## Run

Run each command in a separate terminal from the repository root:

```sh
npm run dev:server
npm run dev:client
```

Open the web version with:

```sh
npm run dev:client:web
```

The API health check is available at `http://localhost:5000/api/health`.
Android and iOS targets can be started with `npm run android --workspace
client` and `npm run ios --workspace client`; the corresponding native
development tooling must be installed on the developer's machine.

For a physical phone, set `EXPO_PUBLIC_API_URL` to the development computer's
LAN address instead of `localhost`.

## Phase 1 verification

After installation, run the web client and server commands above. Confirm the
web page renders and the health endpoint returns JSON with `"status":"ok"`.
Phase 1 does not require Google Cloud credentials or MongoDB credentials.

## Phase 7 verification and deployment preparation

Run the canonical backend test suite:

```sh
npm test
```

Run the Playwright browser suite after starting the Expo web app and configuring
the public Google web client ID:

```sh
npx playwright install chromium
npm run test:e2e
```

Native testing requires an Expo development build. It will not work in Expo Go
after the native Google Sign-In package is enabled.

Before deployment:

1. Configure separate production MongoDB, JWT, Google client, and allowed web
   origin values through the deployment platform's secret/environment settings.
2. Add only exact production web origins to `CLIENT_ORIGINS`.
3. Register production Android and iOS OAuth clients and signing certificates.
4. Use HTTPS for the web origin and API origin.
5. Promote the first administrator only through the server-side
   `npm run admin:promote -- user@hbplus.fit` process.
6. Run CI and the browser suite against a deployed or staging environment.

The CI workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs
the backend suite and Playwright Chromium checks. It does not contain secrets.

## Planned project layout

See `client/README.md` for the frontend layout and dependency roles. Backend
dependencies and environment settings are documented in `server/package.json`
and `server/.env.example`.
