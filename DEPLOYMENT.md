# MATRIA — Complete Deployment Guide (Firebase + GitHub + Vercel)

This guide walks through every step required to take **MATRIA** from your local folder / GitHub repository to a live, free production site on **Vercel** backed by **Firebase Authentication** and **Cloud Firestore** (on Firebase's free **Spark** plan).

---

## Overview of What You Need

- A **Google account** (for Firebase)
- A **GitHub account** (with your repository created)
- A **Vercel account** (free Hobby tier, connected to your GitHub account)

---

## Part 1: Set Up Firebase (Free Spark Plan)

### 1.1 Create a Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a project** (or **Add project**).
3. Name it (for example, `matria-inquiry`) and click **Continue**.
4. You can disable Google Analytics (not needed for MATRIA) and click **Create project**.
5. Wait for provisioning to finish, then click **Continue**.

---

### 1.2 Enable Firebase Authentication
MATRIA uses **Anonymous Auth** so every visitor gets a persistent session ID that prevents duplicate submissions, plus **Google** (and optionally **Email/Password**) for linking across devices and signing into `/admin`.

1. In the left sidebar, click **Build → Authentication**.
2. Click **Get started**.
3. Open the **Sign-in method** tab and enable:
   - **Anonymous**: Click **Anonymous** → toggle **Enable** → **Save**. *(Required)*
   - **Google**: Click **Google** → toggle **Enable** → choose a **Project support email** → **Save**. *(Recommended for contributors & `/admin`)*
   - **Email/Password** *(Optional)*: Enable if you want to sign into `/admin` with email and password instead of Google.

---

### 1.3 Create the Cloud Firestore Database
1. In the left sidebar, click **Build → Firestore Database**.
2. Click **Create database**.
3. Choose **Standard edition** (free tier eligible) and click **Next**.
4. Select a **Location** closest to most of your visitors (e.g., `nam5` US, `eur3` Europe, or `asia-south1` Mumbai) and click **Next**.
5. Start in **Production mode** (we will apply MATRIA's custom rules next) and click **Create**.

---

### 1.4 Deploy Firestore Security Rules & Indexes
MATRIA's security rules ([firestore.rules](firestore.rules)) enforce:
- Anti-duplication per user (`{uid}__{questionKey}`)
- 8-second cooldown rate limiting (`/rate_limits/{uid}`)
- `PENDING` default status so nothing goes public before moderation
- Admin-only moderation via `/admins/{uid}`

You can deploy the rules and indexes in **either** of two ways:

#### Option A: Using the Firebase CLI (Recommended — deploys both rules and indexes)
Run these commands in your project folder (`the matria`):

```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use --add
```
- When prompted, select your Firebase project and give it an alias like `default`.
- Then deploy the Firestore rules and indexes:

```bash
npx -y firebase-tools@latest deploy --only firestore
```

#### Option B: Manual Setup in Firebase Console (No CLI needed)
1. **Rules**:
   - In **Firestore Database → Rules**, delete the default text.
   - Copy the entire contents of [firestore.rules](firestore.rules) from your repo and paste it in.
   - Click **Publish**.
2. **Indexes** (needed for querying approved/user/admin contributions sorted by `createdAt`):
   - Go to **Firestore Database → Indexes → Composite** and click **Add index** for each of these three:
     1. Collection ID: `contributions`
        - Field 1: `status` (`Ascending`)
        - Field 2: `createdAt` (`Descending`)
        - Query scope: `Collection`
     2. Collection ID: `contributions`
        - Field 1: `status` (`Ascending`)
        - Field 2: `category` (`Ascending`)
        - Field 3: `createdAt` (`Descending`)
        - Query scope: `Collection`
     3. Collection ID: `contributions`
        - Field 1: `uid` (`Ascending`)
        - Field 2: `createdAt` (`Descending`)
        - Query scope: `Collection`
   - Wait until each index status shows **Enabled** (usually 1–2 minutes).

---

### 1.5 Create a Web App Inside Your Firebase Project & Get Keys
You must register a **Web App** inside your Firebase project to get the configuration keys that connect Vercel (and your local app) to Firebase.

1. In the Firebase Console, click **Project Overview** (top-left of the sidebar), or click the **gear icon** next to **Project Overview** → **Project settings** and scroll to **Your apps**.
2. Click the **Web** icon (`</>`) to add a new Web App.
   *(If you already have an app, click **Add app** → **Web (`</>`)**.)*
3. Enter an **App nickname** (for example, `matria-web`).
4. Leave **"Also set up Firebase Hosting for this app"** **unchecked** (you are hosting on Vercel).
5. Click **Register app**.
6. On the **Add Firebase SDK** screen, select **Use npm** (or look at the `const firebaseConfig = { ... }` block) and copy these 6 values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
7. Click **Continue to console**.
   *(Tip: If you ever need these values again later, go to **Project settings → General → Your apps → matria-web → Config**.)*

---

## Part 2: Test Locally (Optional but Recommended)

1. In your project root, copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.local`)*
2. Open `.env.local` and paste your 6 Firebase values:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
   *(Note: `.env.local` is already listed in `.gitignore` so your keys stay out of Git, though Firebase client keys are safe in browser bundles because security is enforced by `firestore.rules`.)*
3. Run locally:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:3000`.

---

## Part 3: Push Your Code to GitHub

Make sure all files (including `vercel.json`, `firestore.rules`, `firestore.indexes.json`, and `src/`) are committed and pushed to your GitHub repository:

```bash
git status
git add .
git commit -m "Initial MATRIA website with Firebase and Vercel config"
git push -u origin main
```

---

## Part 4: Deploy on Vercel (Free Hobby Plan)

1. Log in to [Vercel](https://vercel.com/) using your GitHub account.
2. Click **Add New… → Project**.
3. Find your **MATRIA** GitHub repository and click **Import**.
4. Check the **Build & Output Settings** (these match [vercel.json](vercel.json) and [next.config.ts](next.config.ts)):
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./` (unless your code is in a subfolder)
   - **Build Command**: `npm run build`
   - **Output Directory**: Leave as **default** (do **not** override to `out` — Vercel's Next.js builder automatically handles `output: "export"` from [next.config.ts](next.config.ts))
5. Expand **Environment Variables** and add all 6 Firebase variables (set them for **Production**, **Preview**, and **Development**):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
6. Click **Deploy**.
7. Wait ~1 minute for the build to complete. Vercel will give you a live URL such as:
   `https://your-project-name.vercel.app`

*(Optional: If you own a custom domain, add it under **Vercel Project → Settings → Domains** and follow Vercel's DNS instructions.)*

---

## Part 5: Authorize Your Vercel Domain in Firebase (Critical!)

If you skip this step, **Google Sign-In** will fail with `auth/unauthorized-domain`.

1. Open **Firebase Console → Authentication → Settings → Authorized domains**.
2. Click **Add domain**.
3. Enter your Vercel domain **without** `https://` or trailing slashes:
   - Example: `your-project-name.vercel.app`
4. If you attached a custom domain (e.g., `matria.org` and `www.matria.org`), add those as well.
5. Verify `localhost` is also in the list for local testing.

---

## Part 6: Grant Yourself Admin Access (`/admin`)

For security, no one can make themselves an admin from the website. You register your admin UID once in Firestore:

1. Visit `https://your-project-name.vercel.app/admin`.
2. Sign in with **Google** (or Email/Password if you created an account in Firebase Auth).
3. Because you are not registered in `admins` yet, the page will display your exact **Firebase UID** (e.g., `aBcDeFg12345...`). Copy it.
4. Open **Firebase Console → Firestore Database**.
5. Click **Start collection**:
   - **Collection ID**: `admins`
   - **Document ID**: paste your copied **UID**
   - **Field**: `role` | **Type**: `string` | **Value**: `founder`
6. Click **Save**.
7. Go back to `https://your-project-name.vercel.app/admin` and click **Refresh Access** (or reload the page). You now have full moderation, research analytics, and export access.

---

## Part 7: End-to-End Verification Checklist

1. **Anonymous Submission & Anti-Duplication**:
   - Open your live site in an Incognito window.
   - Go to `/foundation` and answer Question `01` (*What should Matria believe?*).
   - Confirm it saves and shows `Recorded in your session (PENDING)`.
   - Reload the page — confirm it still shows your recorded answer and lets you edit the pending entry rather than creating a duplicate.
2. **Privacy Separation**:
   - Visit `/contributions` while logged out or in another browser — confirm your `PENDING` submission is **not** publicly visible yet.
3. **Moderation & Live Stats**:
   - Open `/admin` in your main browser.
   - Find the `PENDING` entry and click **Approve**.
   - Click **Sync Public Stats** (this also runs automatically on moderation actions).
   - Visit `/contributions` — confirm the approved entry now appears.
   - Visit `/` (Section 13: *The Founding Document*) — confirm the dynamic counters updated from `0`.

---

## Troubleshooting

- **`auth/unauthorized-domain` on Google Sign-In**:
  Add your exact `.vercel.app` (or custom) hostname under **Firebase Console → Authentication → Settings → Authorized domains** without `https://`.
- **`Missing or insufficient permissions` in `/contributions` or `/admin`**:
  1. Ensure `firestore.rules` is published in **Firestore Database → Rules**.
  2. Ensure the 3 composite indexes from `firestore.indexes.json` are **Enabled** in **Firestore Database → Indexes**.
  3. For `/admin`, confirm `admins/<your-uid>` exists with the exact UID shown on `/admin`.
- **Site shows "Firebase environment keys are not configured yet"**:
  Double-check all 6 `NEXT_PUBLIC_FIREBASE_*` environment variables in **Vercel → Project Settings → Environment Variables**, then trigger a **Redeploy** in Vercel (Next.js static exports bake `NEXT_PUBLIC_*` values at build time).

