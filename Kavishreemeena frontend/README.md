# Authentication
**Login** Username/password form with validation
**Access Token** Valid for 120 seconds, stored in localStorage
**Refresh Token** Automatic silent refresh before token expiry
**Logout** Clears all auth data and redirects to login

# Job Portal
**Job List** Browse available jobs with search and filter
**Apply Job** Submit applications with form validation
**Protected Routes** Redirects unauthenticated users to login



```bash
# Install dependencies
npm install

# Start development server
npm run dev
```



# Routes

`/login` 
`/jobs` 
`/apply/:jobId` 

# Authentication Flow

1. User logs in with any username/password (demo mode)
2. Mock API returns access token (120s expiry) and refresh token
3. Tokens stored in localStorage
4. Protected routes check authentication status
5. Token auto-refreshes 10 seconds before expiry
6. Logout clears all auth data

# Design Decisions

## Authentication + Token Handling

- I used a small `AuthContext` (`src/context/AuthContext.jsx`) instead of a heavier state library because the app only needs a single global concern: authentication state.
- Tokens are stored in `localStorage` so refresh works even if you refresh the browser tab. Along with tokens, I store a `tokenExpiry` timestamp so the UI and refresh logic can reliably know when the access token is no longer valid.
- Refresh is scheduled slightly before expiry (10 seconds early). This avoids the “token expired mid-request” problem and keeps the flow silent for the user.
- Pages that simulate “API calls” (Jobs list / Apply) call `getValidToken()` first. If the token is expired, it refreshes and returns the new token so the original action can continue without forcing the user back to login.

## Route Protection

- Protected pages are wrapped with a dedicated `ProtectedRoute` component. This keeps route guarding in one place instead of spreading checks across every page.
- When a user is redirected to `/login`, the original destination is preserved in router state so the user lands back where they intended to go after logging in.

## Mock API Approach

- All “backend” logic is mocked in `src/services/mockApi.js` with small artificial delays to make the flow feel realistic.
- Token responses match the spec exactly (fixed access token on login and fixed refreshed token on refresh).

## UI / Styling

- The UI is intentionally minimal and professional: light surfaces, subtle borders/shadows, and consistent spacing.
- I used CSS variables in `src/index.css` as a small design system so the app stays consistent and easy to tweak without introducing a UI framework.

# Tech Stack

**React 19** UI framework
**React Router v7** Client-side routing
**Vite** Build tool
**CSS** Custom styling (no external UI library)

# Project Structure


src/
├── components/
│   ├── Navbar.jsx       # Navigation with auth state
│   ├── Navbar.css
│   └── ProtectedRoute.jsx
├── context/
│   └── AuthContext.jsx  # Auth state management
├── pages/
│   ├── Login.jsx/css    # Login form
│   ├── JobList.jsx/css  # Job listings
│   └── ApplyJob.jsx/css # Application form
├── services/
│   └── mockApi.js       # Mocked API calls
├── App.jsx              # Main app with routing
└── main.jsx             # Entry point

