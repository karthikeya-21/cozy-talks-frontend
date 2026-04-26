# CozyTalks Frontend

CozyTalks is a Next.js frontend for a real-time chat experience with authentication, profile management, chat requests, connected users, and image-enabled messaging. The app is built with the App Router, TypeScript, Tailwind CSS, and `socket.io-client`, and is wired to a backend API through `NEXT_PUBLIC_BACKEND_URL`.

## Features

- Landing page with branded CozyTalks entry flow
- Register and log in with JWT-based auth
- Persisted client-side session hydration
- Dashboard with connected users, discover list, and request notifications
- Real-time chat updates through Socket.IO
- Image upload support in conversations
- Profile editing and account settings flows
- Forgot/reset password screens ready for backend integration

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- ESLint
- Socket.IO client
- Lucide React icons

## App Routes

- `/` - landing page
- `/login` - sign in
- `/register` - create account
- `/dashboard` - chat workspace
- `/profile` - user profile and account settings
- `/forgot-password` - password recovery UI
- `/reset-password` - password reset UI

## Backend Integration

The frontend expects a backend server that exposes API and socket endpoints. By default, it uses:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

This value is used for:

- REST API base: `http://localhost:3001/api`
- Socket connection base: `http://localhost:3001`

The current client integrates with endpoints for:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/me`
- `PUT /api/auth/me/password`
- `DELETE /api/auth/me`
- `GET /api/users/discover`
- `GET /api/users/connections`
- `GET /api/chat-requests`
- `POST /api/chat-requests`
- `PATCH /api/chat-requests/:id`
- `GET /api/messages/conversation`
- `POST /api/messages`
- `POST /api/uploads/image`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

If you are on Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

3. Update `.env` if your backend runs on a different URL.

4. Start the development server:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Available Scripts

- `npm run dev` - start the local development server
- `npm run build` - create a production build
- `npm run start` - run the production server
- `npm run lint` - run ESLint

## Project Structure

```text
src/
  app/          App Router pages
  components/   UI and feature components
  lib/          API client, mappers, socket client, utilities, mock data
public/         Static assets and brand images
```

## Notes

- Auth state is stored in local storage and rehydrated on load.
- The dashboard supports both REST fallbacks and Socket.IO-based message delivery.
- Image sending is limited client-side to image files up to 5 MB.

## Status

This repository currently contains the frontend application only. Make sure the matching backend is running before testing authentication, chat requests, messaging, or uploads.
