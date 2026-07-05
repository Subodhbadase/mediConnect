# MediConnect Backend API Documentation

This README documents the backend API endpoints for MediConnect, focusing on authentication, user, and doctor endpoints. All routes are mounted under the `/api` prefix.

Base URL: `http://localhost:5000/api`

---

## Authentication

### Register
- Endpoint: `POST /api/auth/register`
- Description: Create a new user account.
- Auth: Public
- Request body:
  - `firstName` (string, required)
  - `lastName` (string, required)
  - `email` (string, required, valid email)
  - `password` (string, required, minimum 6 chars)
  - `phone` (string, optional)
  - `role` (string, optional, one of `patient`, `doctor`; defaults to `patient`)
- Success response: `201`
- Error responses:
  - `400` validation error or duplicate email
  - `500` server error

### Login
- Endpoint: `POST /api/auth/login`
- Description: Authenticate a user and return access + refresh tokens.
- Auth: Public
- Request body:
  - `email` (string, required)
  - `password` (string, required)
- Success response: `200`
- Error responses:
  - `400` missing fields
  - `401` invalid credentials or inactive account
  - `500` server error

### Refresh Token
- Endpoint: `POST /api/auth/refresh`
- Description: Exchange a refresh token for a new access token.
- Auth: Public
- Request body:
  - `refreshToken` (string, required)
- Success response: `200`
- Error responses:
  - `400` missing refresh token
  - `401` invalid or expired refresh token
  - `500` server error

### Logout
- Endpoint: `POST /api/auth/logout`
- Description: Invalidate a refresh token for the current user.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body:
  - `refreshToken` (string, optional but recommended)
- Success response: `200`
- Error responses:
  - `401` if missing/invalid token or unauthorized
  - `500` server error

### Get Current User
- Endpoint: `GET /api/auth/me`
- Description: Get the authenticated user's profile.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Verify Email
- Endpoint: `GET /api/auth/verify-email/:token`
- Description: Verify user email address using a token.
- Auth: Public
- Request params:
  - `token` (string)
- Success response: `200`
- Error responses:
  - `400` invalid or expired token
  - `500` server error

### Forgot Password
- Endpoint: `POST /api/auth/forgot-password`
- Description: Request a password reset link.
- Auth: Public
- Request body:
  - `email` (string, required)
- Success response: `200`
- Error responses:
  - `404` no account with this email
  - `500` server error

### Reset Password
- Endpoint: `POST /api/auth/reset-password/:token`
- Description: Reset password with a valid reset token.
- Auth: Public
- Request params:
  - `token` (string)
- Request body:
  - `password` (string, required, minimum 6 chars)
  - `confirmPassword` (string, optional)
- Success response: `200`
- Error responses:
  - `400` invalid or expired token
  - `500` server error

### Change Password
- Endpoint: `POST /api/auth/change-password`
- Description: Change password for the logged-in user.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body:
  - `currentPassword` (string, required)
  - `newPassword` (string, required)
- Success response: `200`
- Error responses:
  - `401` incorrect current password or unauthorized
  - `500` server error

---

## User Endpoints

### Public Stats
- Endpoint: `GET /api/users/public-stats`
- Description: Get aggregated counts for patients, doctors, appointments, and online doctors.
- Auth: Public
- Success response: `200`
- Error responses:
  - `500` server error

### Get User Profile
- Endpoint: `GET /api/users/profile`
- Description: Retrieve the authenticated user's basic profile.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Update User Profile
- Endpoint: `PUT /api/users/profile`
- Description: Update the authenticated user's profile.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body: any user profile fields to update. Common fields include:
  - `firstName`, `lastName`, `email`, `phone`
  - `gender`, `dateOfBirth`, `bloodGroup`, `allergies`
  - `address` object:
    - `street`, `city`, `state`, `country`, `pincode`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### User Dashboard
- Endpoint: `GET /api/users/dashboard`
- Description: Get upcoming appointments for the logged-in patient.
- Auth: Protected
- Headers:
  - `Authorization: Bearer <accessToken>`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Doctor Endpoints

### Search Doctors
- Endpoint: `GET /api/doctors/search`
- Description: Search approved doctors using filters.
- Auth: Public
- Query parameters:
  - `specialization` (string)
  - `city` (string)
  - `minFee` (number)
  - `maxFee` (number)
  - `minRating` (number)
  - `language` (string)
  - `gender` (string)
  - `availability` (string, e.g. `video`)
  - `page` (number, default `1`)
  - `limit` (number, default `12`)
  - `sortBy` (`rating`, `fee_low`, `fee_high`, `experience`)
- Success response: `200`
- Error responses:
  - `500` server error

### Get Specializations
- Endpoint: `GET /api/doctors/specializations`
- Description: Get the list of approved doctor specializations.
- Auth: Public
- Success response: `200`
- Error responses:
  - `500` server error

### Doctor `My Profile`
- Endpoint: `GET /api/doctors/my-profile`
- Description: Get the authenticated doctor's profile.
- Auth: Protected, role `doctor`
- Headers:
  - `Authorization: Bearer <accessToken>`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden if not a doctor
  - `404` doctor profile not found
  - `500` server error

### Create / Update Doctor Profile
- Endpoint: `POST /api/doctors/profile`
- Description: Create or update a doctor profile for the authenticated doctor.
- Auth: Protected, role `doctor`
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body: doctor profile fields, including required values:
  - `specialization` (array of strings, required)
  - `registrationNumber` (string, required)
  - `registrationCouncil` (string, required)
  - `experience` (number, required)
  - `consultationFee` (number, required)
- Optional fields:
  - `subSpecialization` (array of strings)
  - `education` (array of objects with `degree`, `institution`, `year`, optional `country`)
  - `workExperience` (array of objects with `hospital`, `position`, `from`, optional `to`, optional `isCurrent`)
  - `clinicName`, `clinicAddress`, `followUpFee`, `videoConsultationFee`
  - `languages`, `servicesOffered`, `about`
  - `acceptingNewPatients`, `videoConsultationAvailable`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden if not a doctor
  - `404` doctor profile not found (on update)
  - `500` server error

### Upload Doctor Documents
- Endpoint: `POST /api/doctors/documents`
- Description: Upload verification documents for the authenticated doctor.
- Auth: Protected, role `doctor`
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body: multipart form data files via `req.files`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden if not a doctor
  - `404` doctor profile not found
  - `500` server error

### Update Availability
- Endpoint: `PUT /api/doctors/availability`
- Description: Replace availability schedule for the authenticated doctor.
- Auth: Protected, role `doctor`
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body:
  - `availability` (array of objects)
    - `day` (string, required; one of `monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday`)
    - `startTime` (string, required)
    - `endTime` (string, required)
    - `slotDuration` (number, optional, default `30`)
    - `isActive` (boolean, optional)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden if not a doctor
  - `404` doctor profile not found
  - `500` server error

### Get Doctor Profile by ID
- Endpoint: `GET /api/doctors/:id`
- Description: Get public doctor profile by doctor document ID.
- Auth: Public
- Params:
  - `id` (string, required)
- Success response: `200`
- Error responses:
  - `404` doctor not found
  - `500` server error

---

## Common Auth Rules
- Protected routes require header: `Authorization: Bearer <accessToken>`
- Access tokens are issued by `/api/auth/login` and `/api/auth/register`
- Some doctor routes require `role: doctor`
- Role-based authorization returns:
  - `401` for missing/invalid token
  - `403` for insufficient role permissions

## Common Response Structure
Successful responses typically use:
```json
{
  "success": true,
  "data": {...}
}
```
Errors typically use:
```json
{
  "success": false,
  "message": "..."
}
```

## Appointment Endpoints

### Get Available Slots
- Endpoint: `GET /api/appointments/slots`
- Description: Get a doctor's available appointment slots for a specific date.
- Auth: Protected
- Query parameters:
  - `doctorId` (string, required)
  - `date` (string, required, e.g. `2026-07-05`)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` doctor not found
  - `500` server error

### Book Appointment
- Endpoint: `POST /api/appointments`
- Description: Book a new appointment as a patient.
- Auth: Protected, role `patient`
- Headers:
  - `Authorization: Bearer <accessToken>`
- Request body:
  - `doctorId` (string, required)
  - `appointmentDate` (string/date, required)
  - `startTime` (string, required)
  - `type` (string, required, e.g. `video`, `in-person`, `chat`)
  - `symptoms` (array of strings, optional)
  - `notes` (string, optional)
  - `priority` (string, optional, one of `low`, `medium`, `high`, `emergency`)
- Success response: `201`
- Error responses:
  - `401` unauthorized
  - `400` invalid request or time slot unavailable
  - `404` doctor not found
  - `500` server error

### Get My Appointments
- Endpoint: `GET /api/appointments/my`
- Description: Retrieve appointments for the authenticated patient.
- Auth: Protected
- Query parameters:
  - `status` (string)
  - `page` (number)
  - `limit` (number)
  - `upcoming` (boolean)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Get Doctor Appointments
- Endpoint: `GET /api/appointments/doctor`
- Description: Retrieve appointments for the authenticated doctor.
- Auth: Protected, role `doctor`
- Query parameters:
  - `status` (string)
  - `date` (string)
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` doctor profile not found
  - `500` server error

### Get Appointment by ID
- Endpoint: `GET /api/appointments/:id`
- Description: Retrieve a single appointment.
- Auth: Protected
- Params:
  - `id` (string, appointment ID)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` appointment not found
  - `500` server error

### Update Appointment Status
- Endpoint: `PATCH /api/appointments/:id/status`
- Description: Update an appointment's status.
- Auth: Protected
- Params:
  - `id` (string, appointment ID)
- Request body:
  - `status` (string, required)
  - `reason` (string, optional)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden if not appointment participant
  - `404` appointment not found
  - `500` server error

### Reschedule Appointment
- Endpoint: `PUT /api/appointments/:id/reschedule`
- Description: Reschedule a pending or confirmed appointment.
- Auth: Protected
- Params:
  - `id` (string, appointment ID)
- Request body:
  - `newDate` (string/date, required)
  - `newStartTime` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `400` invalid request or unavailable slot
  - `404` appointment not found
  - `500` server error

### Appointment Chat
- Endpoint: `POST /api/appointments/:id/chat`
- Description: Add a chat message to an appointment.
- Auth: Protected
- Params:
  - `id` (string, appointment ID)
- Request body:
  - `message` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Payment Endpoints

### Create Stripe Payment Intent
- Endpoint: `POST /api/payments/stripe/intent`
- Description: Create a Stripe payment intent for an appointment.
- Auth: Protected
- Request body:
  - `appointmentId` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` appointment not found
  - `400` already paid
  - `500` server error

### Stripe Webhook
- Endpoint: `POST /api/payments/webhook/stripe`
- Description: Stripe webhook for payment status updates.
- Auth: Public (raw body required)
- Headers:
  - `stripe-signature`
- Success response: `200`
- Error responses:
  - `400` invalid webhook signature
  - `500` server error

### Create Razorpay Order
- Endpoint: `POST /api/payments/razorpay/order`
- Description: Create a Razorpay order for an appointment.
- Auth: Protected
- Request body:
  - `appointmentId` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` appointment not found
  - `500` server error

### Verify Razorpay Payment
- Endpoint: `POST /api/payments/razorpay/verify`
- Description: Verify a Razorpay payment.
- Auth: Protected
- Request body:
  - `razorpay_order_id` (string, required)
  - `razorpay_payment_id` (string, required)
  - `razorpay_signature` (string, required)
- Success response: `200`
- Error responses:
  - `400` verification failed
  - `404` payment not found
  - `500` server error

### Get My Payments
- Endpoint: `GET /api/payments/my`
- Description: Retrieve payment history for the authenticated user.
- Auth: Protected
- Query parameters:
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Refund Payment
- Endpoint: `POST /api/payments/:id/refund`
- Description: Request a refund for a completed payment.
- Auth: Protected
- Params:
  - `id` (string, payment ID)
- Request body:
  - `reason` (string, optional)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` payment not found
  - `400` only completed payments can be refunded
  - `500` server error

---

## AI Endpoints

### Chat with AI
- Endpoint: `POST /api/ai/chat`
- Description: Send a message to the AI consultation/chat assistant.
- Auth: Protected
- Request body:
  - `message` (string, required)
  - `sessionId` (string, optional)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `400` message required
  - `503` AI service unavailable
  - `500` server error

### Symptom Analysis
- Endpoint: `POST /api/ai/symptoms`
- Description: Analyze symptom details and receive structured recommendations.
- Auth: Protected
- Request body:
  - `symptoms` (array of strings, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `400` symptoms required
  - `500` server error

### Get Chat History
- Endpoint: `GET /api/ai/history`
- Description: Retrieve recent AI chat sessions for the authenticated user.
- Auth: Protected
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Get AI Session
- Endpoint: `GET /api/ai/session/:sessionId`
- Description: Retrieve a single AI session by session ID.
- Auth: Protected
- Params:
  - `sessionId` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` session not found
  - `500` server error

### Delete AI Session
- Endpoint: `DELETE /api/ai/session/:sessionId`
- Description: Soft-delete an AI chat session.
- Auth: Protected
- Params:
  - `sessionId` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Video Endpoint

### Generate Video Token
- Endpoint: `POST /api/video/token`
- Description: Generate a video room token for authenticated users.
- Auth: Protected
- Request body:
  - `roomId` (string, required)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Admin Endpoints

All admin endpoints require:
- `Authorization: Bearer <accessToken>`
- authenticated user role `admin`

### Dashboard
- Endpoint: `GET /api/admin/dashboard`
- Description: Retrieve admin platform statistics.
- Auth: Protected, role `admin`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### User Management
- Endpoint: `GET /api/admin/users`
- Description: List users with optional search and role filters.
- Auth: Protected, role `admin`
- Query parameters:
  - `search` (string)
  - `role` (string)
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Update User
- Endpoint: `PUT /api/admin/users/:id`
- Description: Update a user's profile data.
- Auth: Protected, role `admin`
- Params:
  - `id` (string, user ID)
- Request body: fields to update
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Doctor Management
- Endpoint: `GET /api/admin/doctors`
- Description: List doctors by verification status.
- Auth: Protected, role `admin`
- Query parameters:
  - `status` (string, default `pending`)
  - `search` (string)
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Approve Doctor
- Endpoint: `PATCH /api/admin/doctors/:id/approve`
- Description: Approve a doctor's verification request.
- Auth: Protected, role `admin`
- Params:
  - `id` (string, doctor ID)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Reject Doctor
- Endpoint: `PATCH /api/admin/doctors/:id/reject`
- Description: Reject a doctor's verification request.
- Auth: Protected, role `admin`
- Params:
  - `id` (string, doctor ID)
- Request body:
  - `reason` (string, optional)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Admin Appointments
- Endpoint: `GET /api/admin/appointments`
- Description: List all appointments.
- Auth: Protected, role `admin`
- Query parameters:
  - `status` (string)
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Admin Payments
- Endpoint: `GET /api/admin/payments`
- Description: List payment records and summary totals.
- Auth: Protected, role `admin`
- Query parameters:
  - `page` (number)
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Analytics
- Endpoint: `GET /api/admin/analytics`
- Description: Retrieve high-level platform analytics.
- Auth: Protected, role `admin`
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

---

## Review Endpoints

### Create Review
- Endpoint: `POST /api/reviews`
- Description: Submit a review for a doctor.
- Auth: Protected
- Request body:
  - `doctor` (string, required)
  - `appointment` (string, required)
  - `rating` (number, required, 1-5)
  - `title` (string, optional)
  - `comment` (string, optional)
  - `categories` (object, optional)
    - `punctuality`, `communication`, `expertise`, `overallSatisfaction`
- Success response: `201`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Get Doctor Reviews
- Endpoint: `GET /api/reviews/doctor/:doctorId`
- Description: Retrieve visible reviews for a doctor.
- Auth: Public
- Params:
  - `doctorId` (string, required)
- Success response: `200`
- Error responses:
  - `404` not found
  - `500` server error

### Get My Reviews
- Endpoint: `GET /api/reviews/my`
- Description: Get reviews submitted by the authenticated user.
- Auth: Protected
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Prescription Endpoints

### Create Prescription
- Endpoint: `POST /api/prescriptions`
- Description: Create a prescription by a doctor.
- Auth: Protected, role `doctor`
- Request body:
  - `appointment` (string, required)
  - `patient` (string, required)
  - `doctor` (string, required)
  - `diagnosis` (array of strings, optional)
  - `symptoms` (array of strings, optional)
  - `medications` (array of objects, optional)
    - `name`, `dosage`, `frequency`, `duration` (required), `instructions`, `quantity`
  - `labTests` (array of strings, optional)
  - `followUpDate` (date, optional)
  - `advice` (string, optional)
  - `nextVisit` (date, optional)
- Success response: `201`
- Error responses:
  - `401` unauthorized
  - `403` forbidden
  - `500` server error

### Get My Prescriptions
- Endpoint: `GET /api/prescriptions/my`
- Description: Get prescriptions for the authenticated patient.
- Auth: Protected
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Get Prescription by ID
- Endpoint: `GET /api/prescriptions/:id`
- Description: Retrieve a prescription by ID.
- Auth: Protected
- Params:
  - `id` (string, prescription ID)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `404` not found
  - `500` server error

---

## Notification Endpoints

### Get Notifications
- Endpoint: `GET /api/notifications`
- Description: List notifications for the authenticated user.
- Auth: Protected
- Query parameters:
  - `limit` (number)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Get Unread Count
- Endpoint: `GET /api/notifications/unread-count`
- Description: Get the authenticated user's unread notification count.
- Auth: Protected
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Mark Notification Read
- Endpoint: `PATCH /api/notifications/:id/read`
- Description: Mark a single notification as read.
- Auth: Protected
- Params:
  - `id` (string, notification ID)
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

### Mark All Notifications Read
- Endpoint: `PATCH /api/notifications/read-all`
- Description: Mark all unread notifications as read.
- Auth: Protected
- Success response: `200`
- Error responses:
  - `401` unauthorized
  - `500` server error

---

## Common Auth Rules
- Protected routes require header: `Authorization: Bearer <accessToken>`
- Access tokens are issued by `/api/auth/login` and `/api/auth/register`
- Some doctor routes require `role: doctor`
- Admin routes require `role: admin`
- Role-based authorization returns:
  - `401` for missing/invalid token
  - `403` for insufficient role permissions

## Common Response Structure
Successful responses typically use:
```json
{
  "success": true,
  "data": {...}
}
```
Errors typically use:
```json
{
  "success": false,
  "message": "..."
}
```
