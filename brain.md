# Portfolio Codebase Brain (`brain.md`)

> Single source of truth for `/Users/raj/Projects/portfollio-main`. Read this first before opening `index.html`, `style.css`, or `script.js`.

---

## 1. Project Overview & Owner Identity

- **Type:** Static single-page developer portfolio (vanilla **HTML5 + CSS3 + JavaScript**, zero build step, no `package.json`).
- **Owner:** **Rajes Chandra Das (Raj)** — CSE Undergraduate (Varendra University, expected 2028) & NSDA Level-6 Certified AI Developer.
- **Positioning:** Full-Stack Web Developer (Next.js, Supabase, Laravel) & AI Automation Engineer (n8n, Python).
- **Hosting:** Vercel (`https://portfolliobyraj.vercel.app/` — note double `l` typo in current domain; planned target: `portfoliobyraj.vercel.app` or `rajesdas.vercel.app`).
- **Contact & Socials:**
  - Email: `rajes3554@gmail.com`
  - WhatsApp: `+8801842383444` (`https://api.whatsapp.com/send/?phone=8801842383444`)
  - GitHub: `https://github.com/Raj-444`
  - LinkedIn: `https://www.linkedin.com/in/rajeschandradas`
- **External CDNs (`index.html`):**
  - Fonts: `Uncut Sans` (`@fontsource/uncut-sans@5.2.5`) + `Caveat` (Google Fonts)
  - Smooth Scroll: `lenis@1.1.13`
  - WebGL Shaders: `three@0.160.0` (Fluid Ink / Champagne Glitter + Water-Ripple Image + Darkroom Portrait)
  - Font Awesome `6.4.0`, `canvas-confetti@1.6.0`
  - Form backend: **Web3Forms** (`https://api.web3forms.com/submit`)
- **Design System (`style.css`):** Dual-theme **Paper & Ink** (`#E9E9E6` / `#111111`) ↔ **Night & Champagne Glitter** (`#0F0F11` / `#E9E9E6`), `mix-blend-mode: difference` mega titles, liquid-fill `.pill` buttons, staggered per-char `.roll` links, custom difference cursor, radial theme transition, global `html.still` motion kill-switch.

---

## 2. File & Asset Map

| Path | Role |
| :--- | :--- |
| `index.html` | Entire home page markup: Gooey 7-drop Ink Loader, Header, Hero, Intro, Selected Work (10 projects), Capabilities, Certifications, About, Footer, Modals. |
| `project.html` | Dedicated full-page editorial Case Study view (`project.html?slug=...`) matching `vandanar.design/sofiya` (4-col metadata grid, clickable lightbox screenshot, 30/70 Brief/Approach/Details/Results sections, 3-col metrics, Try It Yourself banner, Next Project nav). |
| `projects-data.js` | Single source of truth (`window.PROJECTS_DATA`) for all 10 projects & full case study copy/metrics. |
| `style.css` (1,594 lines) | Full styling, CSS variables, animations, responsive breakpoints (`992px`, `600px`), modals. |
| `script.js` (179 lines) | Header scroll state, mobile menu toggle, smooth anchor scroll, staggered hero bottom animation, Web3Forms async submit + confetti + success modal, certificate lightbox modal. |
| `IMG_0434.PNG` | Owner portrait (used as favicon and Hero center image). |
| `vuhub.png`, `medisale.png`, `projects/*.png` | 10 Featured Work screenshots (`elanceloura.png`, `packlumestudio.png`, `vuhub.png`, `vusc.png`, `forma.png`, `qamaris.png`, `arcstudio.png`, `trustlab.png`, `humanresearchlab.png`, `medisale.png`). |
| `hero_bg.png` | Present in root, currently **not referenced** in `index.html` or `style.css`. |
| `Certificate/` | 21 files (20 PNGs + 1 PDF). **7 PNGs are actively used** in the marquee; the rest are unused/legacy. |
| `README.md` | GitHub repository README (still has `Rajesh` on L1). |
| `PORTFOLIO_AND_CV_CHANGES_GUIDE.md` | Bengali strategy/action plan for portfolio, 1-page ATS CV, and client outreach. |
| `Rajes_Portfolio_CV_Client_Hunting_Guide.pdf` | Source PDF guide. |

---

## 3. Page Architecture (`index.html`)

| Section | Selector / ID | Approx. Lines | Key Details |
| :--- | :--- | :---: | :--- |
| **Head** | `<head>` | L4–15 | Title, meta description, `IMG_0434.PNG` favicon, `style.css`, Font Awesome, `canvas-confetti`. |
| **Header** | `header#header` | L19–44 | `.logo` ("Raj"), `#mobile-menu-btn`, `nav#nav-menu` linking to `#services`, `#skills`, `#works`, `#certificates`, `#contact`, plus `.btn-touch` CTA. |
| **Hero** | `section.hero` | L48–103 | Centered `.hero-image-wrapper` (`IMG_0434.PNG` + `.hero-glow`), 2-col `.hero-content` (badge, `h2`, `h1`, bio, 2 CTAs: `#works` & WhatsApp), and 5-item `.hero-bottom` strip (`01`–`05`). |
| **Services** | `section.services#services` | L106–128 | 3 `.service-row` items: Full-Stack Web & SaaS MVP, AI Agents & n8n Workflow Automation, UI/UX & E-Commerce. |
| **Process** | `section.process` | L131–154 | 4-column `.process-grid` (`/ 01 Architecture` → `/ 04 Deployment`). |
| **Technical Skills** | `section.tech-stack#skills` | L157–227 | 4 `.skill-category-card`s in `.skills-categories-grid`: Frontend & UI/UX, Backend & Database, AI & Automation, Developer Tools. Each uses `.skill-pill` badges. |
| **Featured Work** | `section.projects#works` | L230–321 | `.projects-grid` with 3 `.project-card`s: **VU HUB** (`vuhub.vercel.app`), **PackLume** (`raj.pro.medisalesoft.com`), **MediSale** (`medisale.us`). Each has `.tags`, title, description, `.btn-project.live`, `.btn-project.github` (all GitHub links currently point to `https://github.com/Raj-444`). |
| **Certifications** | `section.certificates#certificates` | L324–468 | Two infinite-scroll `.marquee-container` rows (Row 1 forward, Row 2 `.reverse`). Each row renders 6 `.cert-card`s duplicated once (12 per row) for seamless `-50%` loop. Clicking any card opens `#certModal`. |
| **Contact** | `section.contact#contact` | L470–539 | 2-col `.contact-container-modern`: left perks + direct email/WhatsApp; right Web3Forms `<form class="contact-form-modern">` with radio pills (`service`, `budget`), `name`, `email`, `message`. |
| **Footer** | `footer.footer` | L543–563 | Large "LET'S WORK TOGETHER" + WhatsApp CTA, copyright line, 4 social links (GitHub, LinkedIn, WhatsApp, Email). |
| **Modals** | `#certModal`, `#successModal` | L569–590 | Lightbox for certificate zoom (`#certModalImg`, `#certModalTitle`, `#closeCertModal`) and form submission confirmation (`#closeModal`). |

---

## 4. Design System (`style.css`)

### CSS Custom Properties (`:root`, L3–14)
```css
--bg-color: #0c0c0c;
--text-color: #ffffff;
--text-muted: #a0a0a0;
--primary-color: #ff4d00;    /* signature orange accent */
--secondary-color: #ff7a00;  /* hover orange */
--glow-color: rgba(255, 77, 0, 0.6);
--font-serif: 'Playfair Display', serif;  /* logo */
--font-sans: 'Inter', sans-serif;         /* body & headings */
--font-accent: 'Outfit', sans-serif;      /* section headers, badges, numbers */
--header-height: 100px;
```

### Section Backgrounds & Spacing
- Alternate dark surfaces: `#0c0c0c` (Hero, Services, Certificates), `#0f0f0f` (Skills), `#0a0a0a` (Process, Projects), `#0d0d0d` (Contact), `#000` (Footer).
- Glassmorphism cards: `background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.06);` with orange hover border (`var(--primary-color)`).
- Responsive breakpoints:
  - `@media (max-width: 992px)`: Mobile full-screen slide-in nav, stacked hero/services/contact/footer, 2-col process grid.
  - `@media (max-width: 600px)`: 1-col process grid.

---

## 5. JavaScript Behaviors (`script.js`)

| Feature | Lines | Mechanism |
| :--- | :---: | :--- |
| Sticky Header | L1–13 | Toggles `.scrolled` on `#header` when `window.scrollY > 50`. |
| Mobile Nav | L15–31 | Toggles `.active` on `#mobile-menu-btn` & `#nav-menu`, locks `body.style.overflow`. Closes on any nav link click. |
| Smooth Scroll | L34–41 | Intercepts all `a[href^="#"]` clicks and calls `scrollIntoView({ behavior: 'smooth' })`. |
| Hero Stagger | L44–48 | Applies staggered `fadeIn` delay (`0.8 + index * 0.1`s) to `.category-item`. |
| Contact Form | L59–119 | Intercepts `.contact-form-modern` submit → `fetch` POST to Web3Forms → 5s `confetti()` burst + activates `#successModal` + resets form. |
| Success Modal | L122–133 | Closes on `#closeModal` click or backdrop click. |
| Cert Lightbox | L136–179 | Clicking `.cert-card` copies `img.src`/`alt` and `p.textContent` into `#certModal`, locks scroll. Closes via `#closeCertModal`, backdrop click, or `Escape`. |

---

## 6. Quick Edit Recipes

- **Add a new project:** Duplicate a `.project-card` block inside `.projects-grid` (`index.html` L235–320), add its screenshot to the root folder, update `.tags`, `<h5>`, `<p>`, and `.project-links` (`Live Preview` + `GitHub Repo`).
- **Add/edit skills:** Edit `.skill-pill` spans inside the 4 `.skill-category-card`s (`index.html` L162–226).
- **Update certificates:** Edit `.cert-card` blocks in `index.html` L333–465. **Remember:** each marquee row duplicates its cards once so the `-50%` CSS loop is seamless.
- **Change theme accent:** Update `--primary-color` and `--secondary-color` in `style.css` L7–9.

---

## 7. Known Tech Debt & Cleanup Notes

1. **`style.css` unused legacy CSS (L599–669):** `.skills-grid`, `.skill-item`, `.antigravity-skill`, `@keyframes antiGravity`, `@keyframes superFloat` are leftovers from an older floating-pills skills layout and are no longer used in `index.html`.
2. **`style.css` duplicate `@keyframes scroll`:** Defined twice (L710–713 and L780–783).
3. **`script.js` no-op listener (L51–56):** Empty `document.addEventListener('mousemove', ...)` placeholder.
4. **Name consistency:** `README.md` L1 still says `Rajesh Chandra Das` (while `index.html` has been updated to `Rajes`).
5. **Project GitHub links:** All 3 project cards currently link to the profile root `https://github.com/Raj-444` instead of individual repo URLs.
6. **Unused assets:** `hero_bg.png` and 13 certificate PNGs in `Certificate/` are not referenced by `index.html`.
