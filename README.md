# Bodyform Physiotherapy — Website Redesign

A premium, high-performance redesign of [bodyformphysiotherapy.co.uk](https://bodyformphysiotherapy.co.uk).
Modern front-end stack, cinematic landing animation, animated hero, and a built-in AI assistant — no build step, no backend, free to host.

---

## ✨ What's inside

| Feature | Detail |
|---|---|
| **Cinematic landing** | The logo *draws itself on* (SVG stroke animation), the wordmark rises, then a runner dashes off to the side and the curtain lifts to reveal the page. |
| **Animated hero** | A live `<canvas>` of flowing wellness waves + drifting particles (with a Bloom-generated backdrop). Video-ready — drop your clips into `assets/video/`. |
| **Smart AI assistant** | "Formy" — a zero-cost chat widget that answers real questions about services, prices, booking, insurance, hours and directions. Upgrade path to a live AI included. |
| **Full sections** | Services, About + animated stat counters, 4-step process, Team, Prices, Testimonials, FAQ accordion, Contact form + map. |
| **Tech** | HTML5, modern CSS (custom-property design system), GSAP + ScrollTrigger, vanilla JS. Fully responsive & accessible (reduced-motion aware, keyboard-friendly). |

## 🧰 Tech stack
`HTML5` · `CSS3 (design tokens)` · `GSAP 3` · `ScrollTrigger` · `Vanilla JS` · `Canvas API` · `Netlify Forms`

## 🚀 Run locally
It's a static site — just open `index.html`, or serve it:
```bash
npx serve .
# or
python3 -m http.server 8080
```

## 🎨 Customise
- **Brand colours** — everything themes from CSS variables at the top of `css/styles.css` (`--brand`, `--mint`, `--accent`). Change three values, the whole site re-themes.
- **Logo** — the animated mark lives inline in `index.html` (and `assets/logos/`). Swap in the real traced logo when ready.
- **Team photos** — the Team section uses branded placeholders. Drop `ammit.jpg` and `amisha.jpg` into `assets/img/` and replace the `.ph-placeholder` divs in `index.html` with `<div class="ph"><img src="assets/img/ammit.jpg" alt="Ammit"></div>`.
- **Backgrounds** — the hero/process/about images are self-hosted in `assets/img/` (Bloom-generated, duotoned to the navy/orange brand).
- **Background video** — uncomment the `<video>` block in the hero and add your MP4s to `assets/video/`.
- **Prices & testimonials** — placeholders are flagged in the markup; swap in real fees and Google reviews.
- **Live AI chatbot** — see the commented `askLiveAI()` stub in `js/chatbot.js`.

## 🌐 Deploy (Netlify)
Push to GitHub (see commands you were given), then in Netlify → **Add new site → Import from Git** → pick this repo. Publish directory is `.` (already set in `netlify.toml`). The contact form works automatically via Netlify Forms.

---
Built with care in Leeds. 💚
