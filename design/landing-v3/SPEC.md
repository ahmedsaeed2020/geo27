# GeoInTime Landing v3 — Implementation Spec (for Cursor)

Source of truth for the design: `design/landing-v3/index.html` (open it in a browser). Images: `design/landing-v3/a/`.
This file says how to rebuild that page inside geo27 (TanStack Start + React). Copy is Arabic, RTL.

## 0. Rules
- Read `AGENTS.md` and `.cursor/rules/project.mdc` first.
- Do NOT touch: database schema, migrations, auth, `.env`, `src/lib/leads.functions.ts` behaviour, CRM, Caddy/server files.
- Reproduce the prototype visually 1:1 (layout, colors, sizes, copy, motion). Do not invent new sections or copy.
- Real screenshots only (`GIT-*.jpg`, `ui-*.webp`). Never fake UI.
- Every animation must stop under `prefers-reduced-motion: reduce`. No layout shift; images get width/height.

## 1. Routes
| Route | Before | After |
|---|---|---|
| `/` | GeoLanding (old) | **GeoLandingV3** (new) |
| `/s`, `/e` | GeoLanding (old, market phone rules) | **GeoLandingV3** with same market logic |
| `/old` (new route) | — | old GeoLanding, `noindex` |
| `/en` | old English | keep old for now (unchanged) |
Keep `geoHead('ar')` SEO on `/`, `/s`, `/e`. `/old` gets `robots: noindex`. Update `src/content/sitemap-baseline.xml` only if a test requires it.

## 2. Files to create
- `src/components/geointime/v3/GeoLandingV3.tsx` — page shell (nav, sections, footer).
- `src/components/geointime/v3/HeroOrbit.tsx`, `ConversionRing.tsx`, `HrExperience.tsx`, `ScreensMarquee.tsx`, `OpsExperience.tsx`.
- `src/components/geointime/v3/landing-v3.ts` — all copy/data arrays (P = 10 scenarios, H = 4 HR tabs, O = 5 ops tabs, S = screens) copied exactly from the prototype `<script>`.
- `src/geointime-v3.css` — the prototype CSS, every selector scoped under `.geo-v3` (no global rules except the `@keyframes`, prefixed `gv3-`).
- Assets: copy `design/landing-v3/a/*` that are not already in `src/assets/geointime/` into `src/assets/geointime/v3/` and import them (Vite bundles them). Convert `.jpg` screenshots to `.webp` only if visually identical.

## 3. Design tokens
`--dk:#181725 --dk2:#201f30 --dk3:#111019 --gr:#11E497 --pn:#F2F3F7 --mu:#6F7080 --line:#DBDDE5`, ease `cubic-bezier(.2,.8,.2,1)`, font Noto Sans Arabic 400–900 (use the font already loaded by the project if it is the same; otherwise add it).

## 4. Signature motif — signal waves (on EVERY section)
- `.wv:before`: tiled SVG of a dot + 3 pairs of arcs (BLE/locator signal), green `#11E497`, opacity .07 on dark / .12 on white, radial mask centred per section (`--wvx/--wvy`), slow drift 40s.
- `.pulseWaves`: 3 rings emitting from the hero stage (3.6s, staggered 1.2s).
- `.sig`: 3 bars animated next to every section kicker.
Copy the exact SVG data-URI from the prototype.

## 5. Sections (top → bottom)
1. **Nav** sticky dark blur. Logo (logo-on-dark) · links الحلول/التشغيل/الموارد البشرية/كيف يعمل (anchor scroll) · CTA «اطلب عرضك» → `#demo`.
2. **Hero orbit** (`#top`): copy right, orbit left.
   - Centre stage circle (green 3px border) with 10 stacked photos crossfading (`.ph.on`), animated dashed route SVG, caption + 2 chips, floating device (phone for scenarios 01 & 06, desktop otherwise) showing that scenario's real screen.
   - 10 thumbnails on an arc (−68° → +68°, radius 46%) with labels; hover/focus/click selects; active has pulsing ring. Auto-advance every 4.2s, paused while pointer is inside the orbit, resumes on leave.
   - 3 satellites (sites-teams / field-team / tasks-execution) jump to scenarios 05 / 02 / 06.
   - Under CTAs: live "NN / 10" + title (aria-live polite). Keyboard: thumbs are buttons, arrow keys move selection.
3. **Conversion ring** (`#demo`): big green ring with photo inside + headline «جرّب المنصة على مشكلة من شغلك.» · 3 white badges الحضور/المواقع/المهام (hover swaps ring photo) · floating real screen `ui-location` · **form card**.
   - **The form MUST reuse the existing lead pipeline**: render `GeoLeadForm` logic (or refactor it into a hook) so submit calls `submitLead` exactly as today (same validation, market phone rules from path `/s`=sa `/e`=eg, consent checkbox, honeypot, attribution/UTM). Only after a successful save open the visitor-sent WhatsApp link. Restyle only (rounded pill inputs, green submit «أرسل طلب التجربة عبر واتساب»).
   - Fields in the design: الاسم الكامل، رقم الجوال، اسم الشركة، المسمى الوظيفي، التحدي (select of the 10 scenarios, synced with the hero selection), ملاحظة. Keep the consent checkbox from the current form.
4. **HR experience** (white, `#hr`): 4 tabs; tab swaps main screen + person photo, highlights chain step (الموظف→الحضور→الطلب→الموافقة), note text below. Faded side screen + rotating green arc around person.
5. **Real screens marquee** (white): 12 real screens, infinite RTL marquee, pause on hover, reduced-motion → static horizontal scroll.
6. **Ops experience** (dark, `#ops`): 5 tabs (02 التغطية default); swaps desktop screen, phone screen, background photo, status chip (red dot = issue, green = ok) and caption. Animated network SVG with pulsing nodes. CTA → `#demo`. Vertical green line + dot into footer.
7. **Footer**: logo, links, WhatsApp, © 2026 GeoInTime · geointime.com.

## 6. Motion summary
Scroll reveal (IntersectionObserver, 26px rise, .8s, stagger .1s) · crossfade 0.7s + slow zoom on stage photos · floating devices 5s · dashed path dash 4s · pulse nodes 2–2.4s · emitting waves 3.6s · marquee 60s · button hover lift. All off under reduced motion.

## 7. Responsive
Breakpoints 980px / 560px exactly as the prototype: hero stacks, thumb labels hidden <560, ring scales `min(480px,118vw)`, tabs 2→1 columns, no horizontal scroll at 390px.

## 8. Done = all true
- `/`, `/s`, `/e` match the prototype at 1366px and 390px (screenshot both and compare).
- A test submission from `/s` is saved through `submitLead` and appears as a lead (then delete the test row).
- No console errors, no failed requests, no horizontal scroll at 390px.
- `npm test` passes and `NITRO_PRESET=node-server npm run build` passes.
- `/old` shows the previous landing.
