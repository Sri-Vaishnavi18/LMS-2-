# LMS — Web & Mobile (Android) OTP Verification Setup Guide

This guide outlines the complete, step-by-step architecture and setup process to enable **real SMS / WhatsApp OTP verification** across both the **Web (`frontend/`)** and **Android Mobile (`frontend/android/`)** versions of your LMS.

---

## Architecture Overview: One Unified Auth Flow

Both your **Web app** and **Android app** share the same React codebase (`frontend/`) and communicate with the same **Express API** (`backend/`). You only need **one backend OTP pipeline**, with lightweight platform-specific enhancements for Web (WebOTP) and Android (SMS auto-read + public API URL).

```text
[Web Browser] ──┐
                ├──► POST /api/v1/auth/send-otp ──► [SMS / WhatsApp Provider (MSG91 / Firebase / Twilio)]
[Android App] ──┘                                              │
                                                               ▼
                ┌──► POST /api/v1/auth/verify-otp ◄── [Worker receives 4/6-digit OTP on phone]
                │
                ▼
     [Backend verifies hashed OTP + issues JWT]
```

---

## Step 1: Choose & Register an OTP Delivery Provider (India)

In India, TRAI regulations strictly govern automated SMS. Choose one of the following providers:

### Option A — MSG91 / Gupshup / 2Factor (Best for Production India SMS)
1. **TRAI DLT Registration (Mandatory for Indian SMS)**:
   * Register your business/entity on a telecom DLT portal (Jio TrueConnect, Airtel DLT, or Vodafone Idea DLT).
   * Register a 6-character **Sender ID** (e.g., `LMSIND`).
   * Submit and get your **OTP SMS Template** approved (e.g., `"Your LMS login OTP is {#var#}. Valid for 5 mins."`).
2. **Configure Keys**:
   * Copy your `AUTH_KEY`, `TEMPLATE_ID`, and `SENDER_ID` into `backend/.env`.

### Option B — WhatsApp Business OTP (Fastest for Blue-Collar India, No DLT Needed)
* Use **Meta WhatsApp Cloud API**, **MSG91 WhatsApp**, or **Gupshup** with a pre-approved Authentication template.
* Frontline workers check WhatsApp more reliably than SMS, and delivery works over Wi-Fi/data even when cellular SMS signal is weak.

### Option C — Firebase Phone Auth (Easiest to Start, No DLT Setup)
* Create a Firebase project → Enable **Authentication > Sign-in method > Phone**.
* Firebase handles SMS delivery, rate limits, and reCAPTCHA (Web) / Play Integrity (Android) automatically.

---

## Step 2: Configure Backend OTP Security (`backend/`)

In production, never store plaintext OTPs or return the OTP in the API response:

1. **Cryptographic OTP Generation**:
   * Use Node's `crypto.randomInt(100000, 1000000)` (6-digit OTP is standard for production; 4-digit is easier for low-literacy workers when paired with strict rate-limiting).
2. **Hash Before Storing + Short TTL**:
   * Store `SHA-256(phone + otp + serverSecret)` with a **5-minute expiry (`expiresAt`)** in SQLite or Redis—never store raw OTPs.
3. **Rate-Limiting & Anti-Abuse**:
   * **Resend Cooldown**: Block `/send-otp` for **30–60 seconds** per phone number, and cap at **3–5 OTPs per hour** per phone/IP (prevents SMS bombing bills).
   * **Attempt Lockout**: Allow a maximum of **5 wrong tries** per OTP; on the 5th failure, delete the OTP and require a fresh one.
4. **Atomic Verification**:
   * On `POST /api/v1/auth/verify-otp`, verify the hash, **immediately delete/consume the OTP** so it cannot be replayed, and then issue the JWT.
5. **Hide Demo OTP in Production**:
   * Remove `otpDemo` from the JSON response when `NODE_ENV === 'production'`.

---

## Step 3: Set Up OTP on the Web Version (`frontend/`)

1. **Environment URL**:
   * Set `VITE_API_URL` in `frontend/.env.production` to your deployed **HTTPS** backend URL (e.g., `https://api.yourdomain.com/api/v1`).
2. **Browser UX & Auto-Fill (WebOTP API)**:
   * Add `autoComplete="one-time-code"` and `inputMode="numeric"` to the OTP input fields so mobile browsers suggest the incoming SMS code above the keyboard.
   * Optionally use the **WebOTP API** (`navigator.credentials.get({ otp: { transport: ['sms'] } })`) and format your SMS to end with `@yourdomain.com #1234` so Android Chrome auto-fills the OTP in 1 tap.
3. **Resend Countdown Timer**:
   * Show a visible `Resend OTP in 30s` countdown so workers do not tap "Send OTP" repeatedly on slow networks.
4. **Remove Simulation Banner**:
   * Hide the `"SMS Simulation OTP"` hint when running in production (`import.meta.env.PROD`).

---

## Step 4: Set Up OTP on the Mobile Version (`frontend/android/` Capacitor)

1. **Fix the Backend URL for Real Phones (Critical)**:
   * On a physical Android phone, `http://localhost:5000` points to the **phone itself**, not your PC.
   * **For Production**: Deploy `backend/` to an HTTPS server (Render, Railway, AWS, DigitalOcean) and set `VITE_API_URL=https://your-api.com/api/v1` before running `npm run android:build`.
   * **For Local Wi-Fi Testing**: Set `VITE_API_URL=http://<YOUR-PC-IP>:5000/api/v1` (or use an `ngrok` HTTPS URL). Note: Android blocks plain `http://` by default unless `android:usesCleartextTraffic="true"` is enabled in `AndroidManifest.xml` (only use this for local testing, never production).
2. **Automatic SMS Reading on Android (Optional, Best UX)**:
   * Use a Capacitor plugin for the **Google SMS Retriever API** (no `READ_SMS` Play Store permission required).
   * Include your Android app's **11-character App Signature Hash** at the end of your SMS template so the Android app reads the OTP automatically without the worker typing it.
3. **If Using Firebase Phone Auth**:
   * Register your Android package ID (`com.lms.app`) in Firebase Console.
   * Add your **SHA-1 and SHA-256** signing fingerprints in Firebase Console.
   * Download `google-services.json` into `frontend/android/app/`.
   * Send the Firebase ID token from the app to your backend, and verify it with `firebase-admin` before issuing your LMS session JWT.

---

## Step 5: End-to-End Testing Checklist

* [ ] **Web (`http://localhost:5173`)**: Enter mobile number → Tap **Send OTP** → Confirm SMS/WhatsApp arrives → Test wrong OTP error & attempt lockout → Test resend cooldown → Enter valid OTP → Confirm dashboard loads.
* [ ] **Mobile (`build-apk.bat` / `run-android.bat`)**: Test on a physical Android phone over **mobile data** (not just PC Wi-Fi) to confirm the app reaches your HTTPS backend URL, receives the real SMS/WhatsApp OTP, and signs in cleanly.
* [ ] **Security Check**: Confirm `localStorage` offline fallback does **not** bypass OTP when `isOffline` is `false`.
