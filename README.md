# OnDrive Cricket

Stack: React (Vite) + Supabase. Colors: #222831, #31363F, accent #F97300.

## Setup
1. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`.
2. `cp .env.example .env` and fill in the project URL and anon key.
3. Deploy edge functions (Supabase CLI):
   ```
   supabase link --project-ref YOUR_REF
   supabase functions deploy auth-login auth-signup place-order submit-payment bulk-inquiry
   supabase secrets set ALLOWED_ORIGIN=https://your-domain.com
   ```
   For `place-order` and `submit-payment` keep JWT verification on (default). For `auth-login`, `auth-signup`, `bulk-inquiry` use `--no-verify-jwt`.
4. `npm install && npm run dev`
5. Sign up on the site, then make yourself admin in the SQL editor:
   `update profiles set role='admin' where id=(select id from auth.users where email='you@example.com');`
6. Open /admin: upload the payment QR (Settings), up to 5 hero slides, and products.

## Security
- Passwords are hashed by Supabase Auth (bcrypt); no plaintext storage, no readable passwords.
- Server-side validation lives in Edge Functions plus DB constraints; prices and stock are computed on the server.
- Login rate limit: 5 failed attempts per email and 20 per IP per 15 minutes. Sign-up, order and bulk forms are limited too.
- Row Level Security on every table; orders/inquiries can only be written via service-role functions.

## Automated QR payment flow
Cart -> `place-order` (validates, reserves stock) -> customer scans admin-uploaded QR and enters the 12-digit UTR (+ optional screenshot) -> `submit-payment` -> admin verifies in one click -> confirmed -> shipped -> delivered.
Unpaid orders auto-expire after 30 minutes via pg_cron and stock is released. Order pages update live via Realtime.
Optional: also enable Supabase Auth's CAPTCHA and email confirmation in the dashboard.
