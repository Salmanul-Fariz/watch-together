# Watch Together — Validation Landing Page
## Build brief for Codex / GitHub Copilot

**Project type:** Small, static, one-page validation website  
**Purpose:** Explain the Watch Together idea in a few seconds and send visitors to the existing Tally survey.  
**Stage:** Early customer validation — this is an idea, not a launched product.  
**Survey URL:** https://tally.so/r/o9BlRX

---

## 1. Product and design direction

Build a minimal, futuristic, warm landing page for **Watch Together**.

The page should help a first-time visitor understand this idea almost immediately:

> Watch videos together with someone who is somewhere else.

The concept is for couples, friends and families who live in different places and want to share a viewing moment. The website is only explaining the concept and inviting people to answer a short survey. It must not imply that the product is already built or that any feature is currently available.

### Design principles

- Minimal first. Every section must earn its place.
- Understandable in 5 seconds. Avoid long explanations and technical terms.
- Futuristic through motion, typography, spacing and subtle visual effects — not through clutter.
- Friendly and human, not corporate or overly promotional.
- Mobile-first, responsive and fast.
- No login, account creation, backend, database, newsletter, fake testimonials, fake user counts, pricing, or product dashboard.
- No unnecessary navigation or multi-page flow.
- The main action is always the survey.

### Visual direction

Use a restrained dark visual theme:

- Page background: `#090B12` or a similarly deep near-black.
- Main text: `#F7F7FB`.
- Secondary text: `#A7A9B8`.
- Accent: soft violet `#9B8CFF` or a similarly restrained lavender.
- Secondary accent may use a subtle blue-violet gradient.
- Cards and borders: translucent dark surfaces with very subtle borders.
- Font: Inter, Geist, or a system sans-serif fallback.
- Rounded corners should be moderate, not excessive.
- Maintain generous whitespace and readable line lengths.

Avoid:
- Rainbow gradients, neon overload, glowing borders everywhere, glassmorphism on every element, excessive blur, noisy backgrounds, stock SaaS illustrations, busy particle effects, and large blocks of text.
- Overly playful cartoon styling.
- Fake app screens that suggest the product already exists.

---

## 2. Proposed page structure

Build one continuous page with only these sections.

### A. Minimal navigation

- Small text/wordmark: **watch together**
- One navigation link: **The idea** (scrolls to the concept section)
- One primary button: **Take the 2-minute survey**
- On mobile, keep navigation compact. Do not create a complicated hamburger menu for only one link and one button.

The wordmark can be plain text. Do not invent a permanent logo system. A simple two-circle / two-screen / linked-play symbol made with inline SVG or CSS is acceptable, but keep it subtle.

### B. Hero — the main impression

Use this exact copy or improve it only slightly while preserving the simple meaning:

**Eyebrow:** A small idea about staying close

**Headline:**
> Far apart. Still together.

**Supporting text:**
> Imagine watching a video, sharing a laugh, or enjoying a moment with someone — even when you're in different places.

**Primary CTA:** Take the 2-minute survey

**Secondary text link:** See the idea

Visual:
- Create one elegant abstract visual showing two separate places connected by one shared viewing moment.
- Prefer a lightweight custom SVG/CSS illustration: two small viewing windows or abstract screens, connected by a flowing line, with one shared play symbol.
- The illustration should feel calm, futuristic and understandable.
- A single tasteful photographic image may be used only if it genuinely improves the story. Do not use a generic business-team photo.
- If using an external photo, use a stable image URL from Unsplash (`images.unsplash.com`) and include a nearby image credit/link where appropriate. Do not use random image-source services.
- Use descriptive alt text. If the image is decorative, use empty alt text.

### C. Concept — explain it in one glance

Heading:
> One moment, shared from anywhere.

Short copy:
> Watch Together is an idea for making it easier for couples, friends and families to enjoy videos together, even when life puts them in different places.

Then show three very small visual points, not large feature cards:

1. **Watch** — Enjoy a video together.
2. **Talk** — Share reactions as it happens.
3. **Feel close** — Make ordinary moments feel shared.

These are ideas being explored, not confirmed product capabilities. Label the section subtly as **What we're exploring** if needed.

### D. Survey invitation

Heading:
> Help shape the idea.

Copy:
> We want to understand how you currently watch videos with people who live elsewhere — what works, what doesn't, and what would make the experience better.

Small note:
> It takes about 2 minutes. No sign-up needed.

Primary CTA:
> Share your thoughts

Both hero and survey CTAs must open the exact Tally URL:
`https://tally.so/r/o9BlRX`

Open the survey in the same tab by default for a simple flow. If opening in a new tab, use safe `rel="noopener noreferrer"` and make the behaviour consistent. Prefer same-tab navigation so the visitor does not get stuck with extra tabs.

### E. Minimal footer

- `watch together`
- `An early idea about sharing moments, wherever we are.`
- `© 2026 Watch Together`
- Optional small **Back to top** link.

Do not add social links, contact details, legal claims, or company information that the founder has not provided.

---

## 3. Motion and interaction

Animation should feel polished and calm, not distracting.

Use CSS transitions and a lightweight motion library only if it materially improves the result. Prefer CSS for most effects.

Required motion:
- Hero text: gentle fade-up on initial load.
- Abstract hero illustration: slow, subtle floating / drifting movement.
- A small connected line or pulse can animate slowly to suggest two places connecting.
- CTA: subtle hover/focus transition; no bouncing.
- Sections: gentle reveal as they enter the viewport, once only.
- Respect `prefers-reduced-motion: reduce`. Disable or greatly reduce non-essential motion when requested by the operating system.
- Avoid scroll hijacking, parallax that affects reading, looping high-energy animation, cursor-following effects, and loading screens.

Motion must not delay access to the headline or survey button. The page must be usable immediately, even if animation fails.

---

## 4. Technical architecture

### Recommended stack

Use:
- React
- Vite
- TypeScript
- Plain CSS or CSS Modules

Keep dependencies minimal. Do not add a full UI component library. Do not add a backend.

Optional:
- `lucide-react` only if a couple of icons are genuinely useful.
- `motion` or `framer-motion` only if CSS is insufficient. Prefer CSS first.

Do not use Next.js for this one-page static validation site. Server-side rendering, API routes and a backend are unnecessary.

### Project quality requirements

- Use semantic HTML (`header`, `main`, `section`, `footer`).
- Use one clear `h1`; maintain logical heading order.
- Ensure keyboard navigation and visible focus states.
- Ensure sufficient colour contrast.
- Add meaningful page title and meta description.
- Add a simple favicon using an inline SVG asset.
- Use responsive layouts for small phones, tablets and desktop.
- Avoid layout shifts; reserve dimensions for images and illustrations.
- Optimize assets; no large video backgrounds.
- External links must be safe.
- No tracking, analytics, cookies, or personal-data collection on this site.
- No form on the landing page. The Tally survey handles responses.
- Do not store survey answers on this website.

### Suggested file structure

```text
watch-together-landing/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx
│   │   ├── Concept.tsx
│   │   ├── SurveyCTA.tsx
│   │   └── Footer.tsx
│   ├── assets/
│   │   └── (only optimized local assets if needed)
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Keep components small. If the result is cleaner with fewer files, that is acceptable. Do not create abstractions just to follow this exact tree.

---

## 5. Copy and honesty rules

- Keep English simple and natural for people with different levels of English.
- Do not use phrases such as “revolutionary platform”, “seamless ecosystem”, “next-generation entertainment”, or other startup jargon.
- Do not say “Watch Together is available now”, “Start watching now”, or imply that users can create rooms today.
- Do not claim support for Netflix, Prime Video, YouTube, personal-file streaming, voice chat, video calls, encryption, low bandwidth, or any technical capability as an existing feature.
- These are possible directions being researched, not promises.
- The purpose of the website is to introduce the idea and collect honest feedback, not to sell a finished product.

---

## 6. Survey integration

Use this exact URL in every survey CTA:

`https://tally.so/r/o9BlRX`

Create a single constant such as:

```ts
export const SURVEY_URL = "https://tally.so/r/o9BlRX";
```

Use it for every button/link to avoid inconsistent URLs.

Add a small accessible link label or `aria-label` where needed. Verify that all survey buttons work on desktop and mobile.

Do not embed the Tally form inside the landing page for this first version. Sending users directly to Tally keeps the experience simple and avoids a long page.

---

## 7. Testing checklist

Before calling the task complete:

1. Run the project locally using the documented command.
2. Check the page at approximately 360px, 390px, 768px, 1024px and 1440px widths.
3. Check that no horizontal scrolling appears.
4. Check every survey CTA points to `https://tally.so/r/o9BlRX`.
5. Check the hero headline and CTA are visible immediately.
6. Check all text is readable and not too small.
7. Check keyboard navigation and focus states.
8. Check reduced-motion behaviour.
9. Check browser console for errors.
10. Run the production build and fix all errors.
11. Confirm the site works as a static build with no backend or environment secrets.

Do not add features beyond this brief without asking first.

---

## 8. Free hosting and domain

Deploy the static Vite build to one of these free hosting services:

- **Cloudflare Pages** — recommended for a simple static site.
- **Netlify** — easy Git-based deployment.
- **Vercel** — also suitable for a small Vite site.
- **GitHub Pages** — possible, but Vite base-path configuration may be needed for a repository subpath.

Use one provider only. Prefer Cloudflare Pages or Netlify for the first deployment.

A free hosting provider generally gives a free subdomain, for example:
- `project-name.pages.dev`
- `project-name.netlify.app`
- `project-name.vercel.app`

A custom `.com` domain is generally not free. The domain name must be purchased from a registrar, then connected to the free hosting provider. Do not promise a free `.com` domain. Do not purchase a domain during validation unless the founder explicitly decides to.

Choose a short temporary subdomain containing `watch-together` or a similar available name. Check availability during deployment; do not assume a name is available.

### Deployment deliverables

At the end, provide:
- The local run command.
- The production build command.
- The folder containing the built static files (`dist`).
- Which hosting provider was chosen and why.
- Exact deployment steps.
- The live public URL after deployment.
- Any remaining issue or manual action required.

Do not claim deployment is complete unless the live URL has actually been created and tested.

---

## 9. Scope and time limit

This is a validation landing page, not the product.

Target:
- Build time: 1–2 hours.
- No paid services.
- No backend.
- No database.
- No login.
- No custom domain purchase.
- No elaborate logo project.
- No complex animation system.

If a design detail takes too long, simplify it.

**Success means:** A visitor understands the idea quickly, feels the page is thoughtful and trustworthy, and can reach the Tally survey in one click.
