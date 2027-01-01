# PolyMath — Learning & Progress Portal

PolyMath is a learning portal with administrator-created student accounts.

## Account workflow
- Administrator signs in with the private admin username and password configured on the API host.
- Administrator registers a student from the Students page.
- The server generates a unique Student ID (also the username) and a random temporary password.
- The administrator sees the credentials once and shares them manually with the student, for example through WhatsApp. The website does not send messages.
- Students sign in using their Student ID/username or registered email and password.

## Deployment
The front end can be hosted on GitHub Pages. The api/ folder requires a Node.js serverless host such as Vercel and an Upstash Redis database.

Set these private environment variables on the API host:
- UPSTASH_REDIS_REST_URL
- UPSTASH_REDIS_REST_TOKEN
- SESSION_SECRET (long random secret)
- ADMIN_USERNAME
- ADMIN_PASSWORD (strong private password)
- APP_ORIGIN set to the exact deployed website origin, e.g. https://meek359.github.io

Set window.POLYMATH_API_BASE in index.html before login.js loads to your deployed API origin, for example: https://YOUR-API.vercel.app.

## Security and limitations
- No OTP, SMTP, TransferNow, or automated WhatsApp/SMS delivery is used.
- Student passwords are generated on the server and stored as salted scrypt hashes. The temporary password is returned only at account creation and is not retrievable later.
- Administrator credentials must be kept in the API host environment variables, never committed to this repository.
- The existing academic dashboard still contains demonstration data and must be connected to protected student-specific APIs before using real student records.
- Configure HTTPS, backups, rate limiting, audit logging, and an administrator password rotation process before production use.
