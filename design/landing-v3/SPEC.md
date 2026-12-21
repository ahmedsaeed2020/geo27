# GeoInTime Landing v3 — Implementation Spec (for Cursor)

Source of truth for the design: `design/landing-v3/index.html` (open it in a browser). Images: `design/landing-v3/a/`.
This file says how to rebuild that page inside geo27 (TanStack Start + React). Copy is Arabic, RTL.

## 0. Rules
- Read `AGENTS.md` and `.cursor/rules/project.mdc` first.
- Do NOT touch: database schema, migrations, auth, `.env`, `src/lib/leads.functions.ts` behaviour, CRM, Caddy/server files.
- Reproduce the prototype visually 1:1 (layout, colors, sizes, copy, motion). Do not invent new sections or copy.
- Real screenshots only (`GIT-*.jpg`, `ui-*.webp`). Never fake UI.
- Every animation must stop under `prefers-reduced-motion: reduce`. No layout shift; images get width/height.

## Brand rules (from the GeoInTime art-director skill — non-negotiable)
- Spring Green `#11E497` is FLAT: no glow, no green shadows, no gradients, no neon. Shadows are neutral (`#181725` at low alpha).
- Dark Daisy `#181725` for dark sections; White / `#F2F3F7` for light ones. No amber/yellow/orange graphics, no `#F4F4F4`.
- Every circle must mean something: portal, orbit, dot-vs-fence, or stacked circles behind a person. No random mint bubbles.
- Real product screens only. Real people photos only. Hero is LIGHT. Nav is white over the light hero, with `logo.png` (dark wordmark).
- Signal-wave motif (tiled arcs + concentric rings) appears faintly in every section.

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
2. **Hero — LIGHT portal + balanced orbit** (`#top`, background `#F2F3F7` + dot grid + signal-wave tiles + 4 concentric rings):
   - Centred head: kicker with signal bars · H1 «من حضور فريقك… إلى رؤية أوضح للعمل.» (أوضح green with an underline that draws in) · sub line · 2 CTAs (green «جرّب GeoInTime على مشكلة من شغلك» → `#demo`, white «شاهد النظام من الداخل» → `#ops`).
   - **Portal**: 470px circle, 12px flat green rim, stacked circles behind it (pale mint disc 540px + half green ring 600px rotating slowly). Inside: the active scenario photo, revealed with a circular clip-path opening from the side of the hovered thumb, slow zoom; dark bottom veil (0.92 → 0.05) so text is always readable.
   - **Text inside the portal**: lower half, right side: «NN / 10» (green), title (white 21px bold), 2 chips (outline + green). Staggered reveal on every change.
   - **Device**: sits low on the LEFT edge of the portal, half outside it. Phone (118px) for scenarios 01 & 06; laptop (215px, thicker bottom bezel) for the rest. Fades/swaps with the scenario, floats.
   - **10 thumbs, 5 right + 5 left**, evenly spaced on an ellipse (RX 410px, RY 262px, angles −50/−25/0/25/50). Labels face OUTWARD (number small above name). Dotted ellipse track with 2 green dots travelling on it (SVG animateMotion 16s). Active thumb: progress ring that fills during the autoplay interval (5.2s) + dashed green connector line to the portal.
   - Hover/focus a thumb = show it and hold; leave the orbit = resume autoplay. Arrow keys move between thumbs. Footer controls: previous · NN/10 · pause/play · next.
   - Subtle parallax on pointer move (portal −10px, device +14px). All off under reduced motion.
   - Mobile (<760px): portal full-width, device top-left inside, thumbs become a horizontal snap row under the portal.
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
