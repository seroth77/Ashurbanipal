# Authentication

**Last updated: 2026-04-23**

---

## Overview

Authentication is handled entirely by **Supabase Auth**. No passwords are stored — users sign in via:
1. **Google OAuth** — one-click sign-in with Google account
2. **Magic link email** — passwordless email link

Both methods produce a Supabase session with a JWT. The JWT is stored in localStorage by Supabase's client SDK and auto-refreshed.

---

## Auth Flow

### Google OAuth
1. User clicks "Continue with Google" on `LoginPage`
2. `authService.signInWithGoogle()` calls `supabase.auth.signInWithOAuth({ provider: 'google' })`
3. Browser redirects to Google consent screen
4. Google redirects back to the app with an auth code
5. Supabase exchanges the code for a session
6. `useAuth` hook detects session change, updates `user` state
7. `LibraryPage` renders (was previously redirecting to `/login`)

### Magic Link
1. User enters email and clicks "Send magic link"
2. `authService.signInWithMagicLink(email)` calls `supabase.auth.signInWithOtp({ email })`
3. Supabase sends an email with a one-time link
4. User clicks the link → session established
5. Same flow as above from step 6

### Sign Out
1. User clicks sign out in `NavBar`
2. `authService.signOut()` calls `supabase.auth.signOut()`
3. Session cleared, `useAuth` updates state, router redirects to `/login`

---

## `useAuth` Hook

```typescript
// src/hooks/useAuth.ts
const { user, loading } = useAuth();
```

- Subscribes to `supabase.auth.onAuthStateChange`
- Returns `{ user: User | null, loading: boolean }`
- `loading` is `true` only during initial session check (prevents flash of login screen)
- Used in `LibraryPage`: `if (!user) return <Navigate to="/login" replace />`

---

## `auth.service.ts`

Implements `IAuthService`:

| Method | Action |
|--------|--------|
| `signInWithGoogle()` | OAuth redirect to Google |
| `signInWithMagicLink(email)` | Sends OTP email |
| `signOut()` | Clears session |
| `getSession()` | Returns current session |
| `getUser()` | Returns current user |

---

## Profile Auto-Creation

When a new user signs up (first auth), a database trigger `handle_new_user` automatically creates a row in the `profiles` table with:
- `id` = `auth.users.id`
- `display_name` = email prefix (part before `@`)

---

## Route Protection

All protected routes check `useAuth()`. If `user` is null after loading, the user is redirected to `/login` via React Router's `<Navigate>`.

Currently protected: `LibraryPage` (`/library`)  
Future: `/u/:username/edit`, profile settings page

---

## Supabase Auth Configuration

Set up in Supabase dashboard:
- Google OAuth provider enabled (requires Google Cloud OAuth credentials)
- Email OTP enabled
- Redirect URLs configured to allow `localhost:5173` (dev) and the Vercel domain (prod)
