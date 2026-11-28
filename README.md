# MATRIA

**An unfinished idea about women, power, liberation and humanity.**

MATRIA is an early-stage philosophical and community inquiry site designed to listen, gather perspectives, document unverified historical threads for research, invite criticism, and prevent duplicate submissions per authenticated session using Firebase Authentication and Cloud Firestore — deployable for free on Netlify or Vercel.

---

## Architecture

- **Frontend**: Next.js 15 (App Router, TypeScript, static export via `output: "export"`) + Tailwind CSS v4.
- **Database & Auth**: Firebase Authentication (Anonymous Auth + optional Google / Email Sign-In) and Cloud Firestore (compatible with the free **Firebase Spark** plan — no Cloud Functions required).
- **Anti-Duplication & Spam Protection**:
  - Single-response prompts write to deterministic Firestore document IDs (`${uid}__${questionKey}`), preventing duplicate submissions per authenticated user at the database rule level. While `status == "PENDING"`, a user can update their existing answer in place without creating a duplicate.
  - Multi-entry archival prompts (Historical Events, Women to Remember) use deterministic content hashes (`${uid}__${questionKey}_${contentHash}`) so identical entries cannot be duplicated.
  - Atomic Firestore `writeBatch` writes enforce an 8-second cooldown via `/rate_limits/{uid}` inside `firestore.rules`.
  - Forms include a hidden honeypot field and strict client + server length validation.

---

## 1. Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Add your Firebase Web App credentials (see Section 2 below) into `.env.local`.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.

---

## 2. Configuring Firebase (Free Spark Plan)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `matria-inquiry`).
2. **Enable Authentication**:
   - Navigate to **Authentication &rarr; Sign-in method**.
   - Enable **Anonymous** (essential for frictionless, private, non-duplicated participation).
   - Enable **Google** (recommended for linking anonymous sessions across devices and for admin sign-in).
   - Optionally enable **Email/Password** if you want email/password login for `/admin`.
   - Under **Authentication &rarr; Settings &rarr; Authorized domains**, ensure `localhost` and your eventual Netlify/Vercel domain (e.g., `your-site.netlify.app` or `your-site.vercel.app`) are listed.
3. **Create Firestore Database**:
   - Navigate to **Firestore Database &rarr; Create database** in Standard mode.
   - Deploy the security rules and composite indexes from this repository:
     ```bash
     npx -y firebase-tools@latest login
     npx -y firebase-tools@latest use --add
     npx -y firebase-tools@latest deploy --only firestore
     ```
     *(Alternatively, copy the contents of `firestore.rules` into **Firestore Database &rarr; Rules** in the Firebase Console and publish.)*
4. **Copy Web App Keys**:
   - Go to **Project Settings &rarr; Your apps &rarr; Add app (Web)** and register your web app.
   - Paste the `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId` values into `.env.local` under `NEXT_PUBLIC_FIREBASE_*`.

---

## 3. Database Structure

### `contributions/{contributionId}`
- Document ID: `{uid}__{questionKey}` (or `{uid}__{questionKey}_{contentHash}` for archival additions).
- Fields:
  - `uid`: Firebase Auth UID
  - `authType`: `"anonymous" | "google"`
  - `category`: `"philosophy" | "history" | "religion" | "politics" | "criticism" | "community" | "future" | "womens_voice" | "mens_voice"`
  - `voicePerspective`: `"woman" | "man" | "unspecified"`
  - `questionKey`, `questionTitle`, `section`
  - `response`, `choiceValue`, `secondaryFields`
  - `anonymity`: `"anonymous" | "first_name"`
  - `displayName`: `string | null`
  - `editedTitle`: `string | null`
  - `status`: `"PENDING" | "APPROVED" | "REJECTED" | "ARCHIVED"` (always `"PENDING"` on submit)
  - `featured`: `boolean`
  - `contentHash`: `string`
  - `createdAt`, `updatedAt`: Firestore server timestamps

### `rate_limits/{uid}`
- `lastSubmittedAt`: server timestamp
- `count`: integer counter enforcing an 8-second minimum interval between submissions in `firestore.rules`.

### `stats/public`
- Public aggregate counters (`ideasCount`, `contributorsCount`, `principlesCount`, `updatedAt`) displayed on the landing page's Founding Document section without exposing pending or private entries.

### `admins/{uid}`
- Presence of a document whose ID equals a user's Firebase Auth `uid` grants moderation and research read/write privileges enforced by `firestore.rules`.

---

## 4. Admin Setup & Moderation

1. Open `/admin` in your browser and sign in with Google (or Email/Password).
2. If your account is not yet an admin, `/admin` will display your exact `uid`.
3. Open **Firebase Console &rarr; Firestore Database**, create a collection named `admins`, and add a document whose **Document ID** is your `uid` (e.g. with field `role: "founder"`).
4. Refresh `/admin`. You can now:
   - View live metrics computed strictly from stored records (total, women's, men's, criticisms, ideas, principles, historical sources, pending count).
   - View live recurring theme percentages computed from real submissions.
   - **Approve**, **Archive**, **Reject**, **Feature**, **Edit title/category**, or **Delete** any contribution.
   - **Sync Public Stats** (automatically updates `stats/public` when you moderate, or manually via the button).
   - **Export** filtered or full contributions as **CSV** or **JSON**.

---

## 5. Free Deployment (Netlify & Vercel)

Because `next.config.ts` uses `output: "export"`, `npm run build` produces a pure static site in `out/` that runs free on both platforms with zero server costs.

### Deploy to Netlify (Free)
1. Push this repository to GitHub/GitLab.
2. In Netlify, click **Add new site &rarr; Import an existing project**.
3. `netlify.toml` is already configured (`command = "npm run build"`, `publish = "out"`).
4. Add your `NEXT_PUBLIC_FIREBASE_*` variables under **Site configuration &rarr; Environment variables**.
5. Deploy and add your `.netlify.app` domain to Firebase **Authorized domains**.

### Deploy to Vercel (Free)
1. Push this repository to GitHub.
2. In Vercel, click **Add New &rarr; Project** and import the repository.
3. `vercel.json` is already configured (`outputDirectory: "out"`).
4. Add your `NEXT_PUBLIC_FIREBASE_*` environment variables in Vercel Project Settings.
5. Deploy and add your `.vercel.app` domain to Firebase **Authorized domains**.

