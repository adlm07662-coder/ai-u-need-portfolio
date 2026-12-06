# Mohamed Adel × AI U NEED

Bilingual responsive portfolio and creative-studio website built with React, TypeScript, Vite and Tailwind CSS.

## Run locally

- Install Node.js LTS.
- Extract the ZIP and open the project folder in a terminal.
- Run `npm install` then `npm run dev`.
- Run `npm run typecheck` and `npm run build` before deployment.

The public site can be previewed without credentials. Supabase is required for admin login, portfolio publishing/uploads and message storage. See `ADMIN-SETUP.md` and `database/schema.sql`.

## Project scripts
- `npm run dev` — local development server
- `npm run typecheck` — TypeScript check
- `npm run build` — production build
- `npm run preview` — preview production output

## Owner assets to add
See `ASSETS-TO-ADD.md`. Do not publish placeholder or invented portfolio work as client work.

## Admin features
The dashboard at `/admin` supports portfolio uploads, contact inbox review, CV PDF replacement, and testimonial draft/publishing. Only published testimonials are shown publicly. See `ADMIN-SETUP.md` for the Supabase admin UUID allow-list setup.
