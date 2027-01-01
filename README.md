# PolyMath — Learning & Progress Portal

A responsive front-end prototype for a coaching institute, designed for GitHub Pages.

## Preview
Open `index.html` in a browser, or publish this repository with GitHub Pages.

## Demo features
- Three preview roles: Institute Admin, Parent and Student (use the role selector in the top bar).
- Student registration and directory search/filter.
- Academic progress and attendance overview.
- Individual parent message composer and demo message history.
- Fee status register and reminder workflow.
- Sample institute announcements.

## GitHub Pages deployment
This repository includes a GitHub Actions workflow that publishes the static site from the repository root. After the workflow completes, the site should be available at:
https://meek359.github.io/polyMathic/

If Pages is not yet enabled for GitHub Actions, open **Settings → Pages** and select **GitHub Actions** as the Build and deployment source.

## Important prototype limitation
This is a browser-only demonstration. Data is sample data and changes are held in page memory; refreshing resets them. The role selector is for interface preview only, not secure authentication. Messages are not actually delivered, and fees cannot be paid through this prototype.

A real institute portal needs a backend and database, secure student/parent accounts, verified parent–student linking, role-based access control, encrypted transport, audit logs, backups, and a trusted payment gateway if online payments are added. Never publish real student or parent information in this static GitHub Pages prototype.


## OTP login setup (new)

The static page now displays an OTP login screen. The login API is a separate Node.js serverless service intended for Vercel; GitHub Pages cannot run SMTP or server-side code itself.

### Deploy the API
1. Import this same GitHub repository into Vercel and deploy it. The `api/` directory contains the OTP request and verification endpoints.
2. Create an Upstash Redis database and connect its REST URL/token to the Vercel project (or set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
3. Add these Vercel environment variables:
   - `SMTP_HOST`, `SMTP_PORT` (usually 587), `SMTP_SECURE` (usually false), `SMTP_USER`, `SMTP_PASS` (Gmail App Password), and optionally `MAIL_FROM`.
   - `OTP_SECRET` and `SESSION_SECRET`: long, random, private values; never commit them.
   - `USERS_JSON`: JSON object mapping registered email addresses / E.164 phone numbers to roles. Example: `{"admin@example.com":"Admin","parent@example.com":"Parent","student@example.com":"Student"}`.
   - `APP_ORIGIN=https://meek359.github.io`.
   - Optional SMS: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`. SMS numbers must be in international E.164 format.
4. In `login.js`, replace `https://YOUR-VERCEL-PROJECT.vercel.app` with the actual Vercel deployment origin, then commit the change.
5. Redeploy Vercel after setting environment variables. GitHub Pages will publish the updated static login screen after the GitHub commit.

### Current scope and important security notes
- OTPs are randomly generated, HMAC-protected, stored in Redis with a five-minute expiry, and removed after successful verification. Requests are rate-limited and verification attempts are limited.
- Email delivery uses SMTP via Nodemailer. SMS delivery is optional and uses Twilio; no SMS provider is enabled until its credentials are configured.
- This is an integration starter, not a complete production identity system. The current portal UI uses a client-side role preview and demo data. The returned signed token is not yet enforced on every portal data/API request, and role-based records are not securely isolated. Do not use it for real student records or treat it as production-ready until protected data APIs, server-side token validation, secure session cookies, account enrollment, and authorization checks are implemented.
- Never put SMTP passwords, Twilio tokens, Redis credentials, or signing secrets in browser JavaScript or GitHub files.
