# Health Buddy

## Start the app

From the project directory, run:

```sh
npm install
npm start
```

Open the frontend URL printed by Vite (usually `http://localhost:5173`). The
backend starts alongside it on port 5000.

The backend uses `MONGO_URI` from `.env` when set. If a local MongoDB server
isn't available, it starts a bundled local MongoDB automatically and keeps its
database files in the ignored `data/` folder. The first start may download the
MongoDB program needed for this bundled database. Set `MONGO_URI` to use your
own MongoDB instance, or set `VITE_API_URL` if the API runs at a different URL.
For production, configure a private `JWT_SECRET`; local development generates
and persists one automatically.

Email verification is required for new accounts. Configure `SMTP_HOST`,
`SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` in
`.env` using credentials from your email provider. Set `APP_URL` to the
frontend's public base URL so verification links return to your deployed app.
Verification links expire after 24 hours. Existing accounts remain verified.

## Authentication API

- `POST /api/auth/signup` accepts `{ "name", "email", "password" }`.
- `POST /api/auth/login` accepts `{ "email", "password" }`.
- `POST /api/auth/verify-email` accepts `{ "token" }` from the emailed link.
- `POST /api/auth/resend-verification` accepts `{ "email" }`.
- `POST /api/auth/verify-2fa` completes login with `{ "challengeToken", "code" }`
  when two-factor authentication is enabled.
- Authenticated two-factor endpoints are available at
  `GET /api/auth/2fa/status`, `POST /api/auth/2fa/setup`,
  `POST /api/auth/2fa/enable`, and `POST /api/auth/2fa/disable`.

Accounts without two-factor authentication receive a JWT token after login.
Accounts with it enabled must verify a time-based code from Google Authenticator
or a compatible app before receiving a JWT. Enrollment and management are
available from Settings. The authenticator secret is encrypted using a key
derived from `JWT_SECRET`, so keep that secret stable: rotating it requires
users to enroll their authenticator again.
