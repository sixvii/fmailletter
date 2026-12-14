# Letter Backend

Express + MongoDB backend for auth, profiles, follows, and uploads.

## Setup

1. Copy env file:

```bash
cp .env.example .env
```

2. Update `.env` values (`MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

Optional rate-limit env vars:
- `RATE_LIMIT_WINDOW_MS` (default: `900000`)
- `RATE_LIMIT_MAX` (default: `300`)
- `RATE_LIMIT_AUTH_MAX` (default: `30`)
- `RATE_LIMIT_UPLOAD_MAX` (default: `40`)

3. Install dependencies:

```bash
npm install
```

4. Run dev server:

```bash
npm run dev
```

Backend starts on `http://localhost:4000` by default.

## API Base

Frontend should use:

```env
VITE_API_URL=http://localhost:4000/api
```

## Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/request-password-reset`
- `POST /api/auth/reset-password`
- `GET /api/profiles/me`
- `PUT /api/profiles/me`
- `GET /api/profiles/search?q=...`
- `GET /api/follows`
- `POST /api/follows/:userId`
- `DELETE /api/follows/:followId`
- `POST /api/uploads` (multipart form field: `file`)


mongodb+srv://xivi9x:letterfuture@cluster0.6vcpjpu.mongodb.net/cluster0?appName=Cluster0