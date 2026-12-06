# Admin and backend setup

The website runs without a backend for preview. Portfolio publishing, secure admin login, file uploads and message storage require a Supabase project.

1. Create a free project at https://supabase.com/.
2. Open **SQL Editor**, paste and run `database/schema.sql`.
3. In **Authentication → Users**, create your administrator account. Copy its user UUID. Do not put credentials in source code.
4. In **SQL Editor**, after running the schema, allow-list only your own Auth user UUID with: `insert into public.admin_users(user_id) values ('YOUR-AUTH-USER-UUID');` Replace the placeholder with the UUID copied in step 3. This is required for dashboard write access.
5. In **Project Settings → API**, copy the Project URL and anon/public key.
6. Copy `.env.example` to `.env` in the project root and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never use the `service_role` key in the browser or in `.env`.
7. Restart the dev server after editing `.env`.
8. Open `/admin` and sign in with the account created in step 3.

## Security note
The supplied SQL uses Supabase Auth, row-level security and an explicit `admin_users` allow-list. Only UUIDs inserted into that table can manage projects, messages, CV files and testimonials. Disable public account registration in Supabase Auth. Keep the service-role key server-side only. Set up email delivery separately if you want contact messages forwarded to an inbox; the form stores messages in the database when configured.

## Media limits
The sample storage bucket allows image/video MIME types and PDF CV files up to 50 MB per file. Adjust the bucket limits and allowed types in Supabase if needed. Large video delivery is better handled by a dedicated video host/CDN.
