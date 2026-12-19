# Server

The Express API owns persistence and is the authority for authentication and
authorization. It verifies Google identity tokens, enforces the company email
domain, issues application JWTs, and protects user APIs.

## Database setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` in `server/.env` to your own development MongoDB connection
   string. Do not commit `.env` or paste credentials into source code.
3. Configure `GOOGLE_CLIENT_IDS` with the comma-separated OAuth client IDs for
   the supported platforms.
4. Set `JWT_SECRET` to a random secret of at least 32 bytes. Keep it private.
5. Run `npm run dev:server` from the monorepo root.

The API connects to MongoDB and initializes the User model's indexes before it
starts listening. It also initializes the revoked-token TTL index. Startup
fails explicitly if the URI is missing, the database cannot be reached, or
indexes cannot be initialized. Google and JWT configuration are required by
authentication requests, not by the health endpoint.

## User model

`models/User.js` defines required name, normalized unique email, unique Google
ID, profile picture, and a role that defaults to `user`. Mongoose timestamps
provide `createdAt` and `updatedAt`. The model rejects email addresses outside
the exact `@hbplus.fit` domain as a storage-level safeguard. Google identity
verification is still independently required before a profile can be stored.

## Authentication endpoints

- `POST /api/auth/google` accepts only `{ "idToken": "..." }`. The server
  verifies the token's signature, expiration, and audience using Google's
  verification library, then checks `email_verified` and the exact email
  domain. It never trusts a client-submitted email or role.
- `GET /api/auth/me` returns the authenticated user for a valid bearer JWT.
- `GET /api/users/profile` returns protected profile information.
- `POST /api/auth/logout` revokes the current JWT ID in MongoDB. A TTL index
  removes the revocation record after the token expires.

Application tokens use HS256, a one-hour expiry, and fixed issuer/audience
claims. Protected routes verify the token and load the user from MongoDB on
each request.

## Role authorization

- New authenticated users receive the `user` role; Google login and API request
  bodies cannot modify it.
- `GET /api/users/profile` is available to any authenticated user.
- `GET /api/users` is available only to users whose MongoDB record has
  `role: "admin"`. Role authorization happens in `adminMiddleware` after
  `authMiddleware` loads the user from the database.
- Promote an existing verified-domain user only through the trusted server
  administration process:

```sh
npm run admin:promote -- employee@hbplus.fit
```

The script requires `MONGODB_URI` in `server/.env`, requires the exact
`@hbplus.fit` domain, and changes only the MongoDB role. It must be kept
outside any public API or browser user-input flow.

Run the backend tests with:

```sh
npm run test --workspace server
```
