# Lift Club

A gym membership app for **Lift Club**, a gym in Kenya. It is a React web app that also ships as an Android APK (via Capacitor). It has two sides:

- **Members** sign up, choose a plan, pay, and get a personal QR code to enter the gym.
- **Front-desk staff** scan QR codes at the door, confirm payments, and manage members.

It also includes a public marketing site (equipment, programs, testimonials, FAQ, pricing) at the root URL.

> **Demo status:** this is a front-end prototype. All data lives in the browser's `localStorage`, seeded from JSON files. There is no backend, no real login security and no real M-Pesa charge. See [Limitations](#limitations).

## How it works

### Members (`/app/member`)
1. **Sign up** with name, phone and email, or log in with a phone number.
2. **Choose a plan** (Day, Weekly, Monthly, Quarterly, Annual; defined in `src/data/plans.json`).
3. **Pay** by M-Pesa (simulated STK push) or Cash at the front desk.
4. Once staff **confirm the payment**, the plan goes live and the member's **QR pass** is valid until the plan expires.
5. Renewing early stacks on the remaining time. A lapsed plan restarts from today.

### Staff (`/app/admin`)
Log in with the staff PIN, then:
- **Scan:** scan a member's QR code (camera, via `html5-qrcode`). Shows whether the plan is active, expired, suspended or pending, and records the check-in.
- **Members:** list, view details, suspend or reactivate.
- **Payments:** confirm pending payments, which applies the plan to the member.

### Pricing
Monthly (KSh 6,000) is the base rate. Quarterly is 10% off, Annual 20% off. Day pass and Weekly are priced slightly above pro-rata.

### Code layout
```
src/
  App.jsx          routes (HashRouter); the Android app skips the marketing site
  app/
    store.jsx      all state + actions (login, signup, pay, confirm, check-in), persisted to localStorage
    Auth.jsx       login / signup
    Member.jsx     pass, plans, payment
    Admin.jsx      scan, members, member detail, payments
    Shell.jsx, ui.jsx   layout and shared UI
  site/Site.jsx    public marketing site
  data/            members.json (seed + staff PIN), plans.json, gym.json (site content)
android/           Capacitor Android project
public/            favicon, media, and a prebuilt lift-club.apk
```

## Setup

**Requirements:** Node.js 20+ and npm. Android Studio is only needed to build the APK.

```bash
git clone https://github.com/bmwangi-dev/lift-club-web.git
cd lift-club-web
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with Oxlint |

### Demo accounts
Seed data lives in `src/data/members.json`.

| Role | Login |
|---|---|
| Staff | PIN `1234` |
| Member (active) | phone `0712345678` (Amina) |
| Member (suspended) | phone `0745678901` (Kevin) |
| Member (pending payment) | phone `0756789012` (Zawadi) |

Seed dates are shifted at load so the demo always looks current. To reset to the seed data, clear the site's `localStorage` (key `lc-state-v1`).

### Build the Android app
```bash
npm run build
npx cap sync android
npx cap open android      # then Build > Build APK in Android Studio
```
App id: `ke.liftclub.app` (see `capacitor.config.json`). QR scanning needs camera permission on the device.

## Limitations

Before using this for real members you would need to:

- **Add a backend and database.** State is per-browser, so staff and members do not share data across devices.
- **Replace the staff PIN.** `1234` is hard-coded in the client and visible to anyone. Use real authentication, and verify members beyond just a phone number.
- **Integrate real M-Pesa.** The payment screen simulates an STK push. Real payments need the Safaricom Daraja API (STK Push plus a callback endpoint), which must run on a server because it needs secret keys. Payments would then be confirmed automatically instead of by staff.
- **Sign QR codes server-side** so passes cannot be forged from a member ID.
