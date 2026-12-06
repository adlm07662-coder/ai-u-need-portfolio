# CLAUDE.md — Project context for future sessions

## Project
Portfolio website combining two identities: **Mohamed Adel** (personal portfolio) and **AI U NEED** (creative brand).
Tagline: "Your Vision. Our Creative Touch." Owner writes Egyptian Arabic; English level B1+, so keep English copy plain.

## Hard rules
- Work in stages. Finish a stage, run its checks, report real results, then STOP and wait for approval.
- Git (if used): commit only after the owner approves a stage; never commit unfinished work; never commit `.env` or secrets; never delete or reset history; do not push.
- Never overwrite or delete files the owner did not ask about.
- Never invent portfolio projects, testimonials, statistics, visitor numbers, or personal details.
- Never report a feature as working unless it was actually tested. Say what was not tested.
- No secrets in frontend code. Admin security must be server-side.
- Services are exactly: Video Editing & Clipping, Photo Editing, Logo Design, Motion Graphics, Product Advertisement Creation, Data Entry. Never add Customer Service.
- Skill levels: Advanced (the six services), Intermediate (Microsoft Excel, Microsoft Word), Beginner (AI Training & AI Tasks).
- Flag any content involving music, women/girls appearing, gambling/betting, or alcohol to the owner.

## Design rules
- Palette (Tailwind tokens): `ink` matte black, `navy-*`, `charcoal-*`, `steel-*` (metallic text), `volt-*` electric blue accent.
- Fonts: `font-display` Bricolage Grotesque; `font-sans` Instrument Sans; Arabic falls back to IBM Plex Sans Arabic.
- One decorative device: the metallic hairline (`.metal-line`, `.metal-border`). No heavy glow, no heavy glassmorphism.
- Motion is sparse: one entrance (`animate-rise`) on the home hero; hover/press transitions only. Respect `prefers-reduced-motion`.
- Avoid all-caps labels, numbered markers on non-sequences, and identical-card grids.

## Conventions
- TypeScript strict. Components are function components, default export, one per file.
- Every visible string goes through i18next (`src/i18n/en.json` and `ar.json`, same keys).
- RTL: use logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `text-start`, `border-s`). Never `ml-`/`mr-`/`left-`/`right-` for layout.
- Language: saved choice in localStorage key `ainp-lang`, else browser language; `<html lang dir>` is set on change.
- Use `lucide-react` for icons. Use the base components in `src/components/ui`.

## Folder structure
```
public/assets/{profile,brand,cv,icons}
public/assets/portfolio/{video-editing,photo-editing,logo-design,motion-graphics,product-advertisements,data-entry}
src/{components,layouts,pages,admin,hooks,lib,services,i18n,styles,types}
backend/  database/  migrations/  docs/
```

## Stage plan
1. Foundation (done, awaiting approval): stack, design system, layout, i18n/RTL, docs.
2. Public pages in EN/AR: landing/identity, hero, about, services, skills, tools, contact, footer.
3. Backend: database, admin login, storage, security. Needs the owner's accounts (a Neon Postgres project already exists; storage and auth provider to be decided).
4. Portfolio system, CV upload/viewer, testimonials, visitor counter.
5. SEO, performance, deployment setup, full testing.

## Important decisions
- Tailwind v3 (stable) rather than v4.
- Fonts bundled via @fontsource for privacy and speed.
- Stage 1 has only two routes (`/`, `/design-system`) plus a 404. The design-system page is a temporary reference and can be removed before launch.
