# MediConnect Frontend

This repository contains the React + Vite frontend for the MediConnect telehealth platform.
It is built with modern web tooling, responsive UI patterns, role-based route separation, and a reusable component system.

## Overview

MediConnect is a multi-role healthcare platform with three user personas:
- `patient`: book doctors, manage appointments, chat with AI, view prescriptions and payments.
- `doctor`: manage availability, review appointments, maintain their medical profile and patient data.
- `admin`: monitor platform health, approve doctor accounts, manage users, appointments and payments.

The frontend uses:
- React 18 + Vite
- React Router v6 for nested and protected routes
- Axios for HTTP and token refresh flows
- Tailwind CSS for custom design system
- Socket.io client for realtime notifications
- Context API for auth and theme state
- Utility hooks for async operations, debouncing, pagination

## Architecture

### Entry point
- `src/App.jsx`
  - wraps the app with `BrowserRouter`, `ThemeProvider`, and `AuthProvider`
  - defines `PublicRoute` and `PrivateRoute`
  - uses nested routes under `/patient`, `/doctor`, `/admin`
  - mounts `AppShell` inside each role-specific private route to provide shared layout, navigation and notifications

### Auth and route protection
- `src/context/AuthContext.jsx`
  - loads user from existing `accessToken` on app startup via `GET /api/auth/me`
  - stores `accessToken` and `refreshToken` in `localStorage`
  - exposes `login`, `register`, `logout`, `updateUser`, and `loadUser`
  - handles invalid tokens by clearing storage and forcing re-login

- `src/App.jsx` route guards:
  - `PrivateRoute` checks auth initialization, user presence and role membership
  - `PublicRoute` redirects signed-in users to their dashboard
  - role mismatch redirects to the correct dashboard

### HTTP service layer
- `src/services/api.js`
  - Axios base client pointed at `/api`
  - request interceptor attaches `Authorization: Bearer <token>` header
  - response interceptor handles `401` responses and token refresh
  - queued refresh logic allows concurrent failed requests to retry once `accessToken` is renewed

- Service modules provide clear API boundaries:
  - `authService`
  - `userService`
  - `doctorService`
  - `appointmentService`
  - `paymentService`
  - `aiService`
  - `reviewService`
  - `prescriptionService`
  - `notificationService`
  - `adminService`

### Layout and shared UI
- `src/components/layout/AppShell.jsx`
  - role-aware sidebar navigation and mobile drawer behavior
  - top bar with theme toggle, notifications, and user mini-profile
  - `Outlet` renders nested page routes
  - initializes Socket.IO with `accessToken`
  - fetches unread notification count and updates badge state

- `src/components/common/NotificationPanel.jsx`
  - fetches the latest notifications
  - allows mark-as-read and mark-all-read
  - displays live updates via socket events

- `src/components/ui/index.jsx`
  - reusable UI primitives:
    - `LoadingSpinner`, `LoadingCard`
    - `Avatar`, `StatusBadge`, `EmptyState`, `Modal`, `ConfirmDialog`
    - `StarRating`, `Pagination`, `TabBar`
  - keeps common design tokens consistent across pages

### Theme and global styles
- `src/context/ThemeContext.jsx`
  - toggles between light and dark mode
  - stores user preference in localStorage

- `src/styles/globals.css`
  - defines base colors, component utility classes, and Tailwind component styles
  - custom button, card, badge, form, and layout classes
  - support for dark mode variables and custom scrollbar styling

### Utility hooks and helpers
- `src/hooks/index.js`
  - `useAsync`: generic async loading + error handling
  - `usePagination`: data pagination and server-side page fetches
  - `useDebounce`: input debounce for search/filter UX
  - `useLocalStorage`: persistent state wrapper
  - `useOutsideClick`: click-away detection for overlays
  - `useMediaQuery`: responsive state for viewport queries
  - `useNotifications`: socket-based notification subscriptions

- `src/utils/helpers.js`
  - date formatting helpers using `date-fns`
  - currency formatting for INR
  - status badge color mapping
  - password, slug and time slot utilities
  - specialization and day constants for forms

## UI / UX Flow

### Patient journey
- `/patient`
  - dashboard overview
- `/patient/doctors`
  - filtered doctor search with sort, city, fee, rating and availability
- `/patient/doctors/:id`
  - doctor detail page and booking CTA
- `/patient/book/:doctorId`
  - appointment booking page with selected doctor and schedule
- `/patient/appointments`
  - appointment list and detail page
- `/patient/ai-chat`
  - AI consultation chat experience with session history, urgency indicators and specialist recommendations
- `/patient/prescriptions`
  - prescription history and download support
- `/patient/profile`
  - profile management, medical info, security section

### Doctor journey
- `/doctor`
  - dashboard with appointments, ratings, revenue metrics
- `/doctor/availability`
  - working hours editor and slot scheduling
- `/doctor/appointments`
  - appointment management and status updates
- `/doctor/patients`
  - patient list and records
- `/doctor/profile`
  - doctor credential/profile builder, specialization selection, verification badge state
- `/doctor/prescriptions/write/:appointmentId`
  - prescription authoring workflow

### Admin journey
- `/admin`
  - analytics and health metrics
- `/admin/users`
  - user management
- `/admin/doctors`
  - doctor approvals and verification flows
- `/admin/appointments`
  - appointment oversight
- `/admin/payments`
  - payment and refund monitoring

### Supplemental pages
- `/login`, `/register`, `/forgot-password`, `/reset-password/:token`, `/verify-email/:token`
- `/terms`, `/privacy-policy`
- `/video/:roomId` for standalone video call page

## Key UX strengths

- Clear role-based separation minimizes navigation friction for patients, doctors, and admins
- Persistent side navigation and topbar provide context and quick access to notifications
- Responsive mobile drawer and adaptive layout support small screens
- Form-driven pages use progressive disclosure and strong affordances
- AI consultation UI combines chat, session history, and recommended specialists
- Real-time notifications improve engagement and workflow awareness

## Developer setup

1. Install dependencies

```bash
cd mediconnect-frontend
npm install
```

2. Configure local environment

Create `.env.local` with:

```env
VITE_API_URL=http://localhost:8080
VITE_RAZORPAY_KEY=rzp_test_SjNaRNM2Ff6CSh
```

3. Start development server

```bash
npm run dev
```

4. Build for production

```bash
npm run build
```

## Integration notes

- The frontend expects the backend API to be proxied through `/api`.
- Authentication flow depends on access/refresh tokens managed in `localStorage`.
- Real-time notifications use `socket.io-client` and rely on the `accessToken` for auth.
- Payment modules include Stripe and Razorpay integration points.

## Recommended enhancements

- add centralized error boundary and global API error handling
- move auth token state to React context or secure HTTP-only cookies for improved security
- add form validation schema with `zod` or `Yup`
- extract repeated form field patterns into reusable components
- add unit/integration tests for service modules and route guards
- implement feature flag support for A/B or mode gating

## File map (selected)

- `src/App.jsx`
- `src/context/AuthContext.jsx`
- `src/context/ThemeContext.jsx`
- `src/services/api.js`
- `src/services/socket.js`
- `src/components/layout/AppShell.jsx`
- `src/components/common/NotificationPanel.jsx`
- `src/components/ui/index.jsx`
- `src/hooks/index.js`
- `src/utils/helpers.js`
- `src/styles/globals.css`
- `src/pages/patient/AIConsultation.jsx`
- `src/pages/patient/SearchDoctors.jsx`
- `src/pages/doctor/Availability.jsx`
- `src/pages/doctor/Profile.jsx`
- `src/pages/patient/Profile.jsx`
- `src/pages/admin/Dashboard.jsx`
