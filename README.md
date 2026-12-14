# Ahmed Embarak Sadek Ahmed — Engineering & Technology Portfolio

A custom, framework-free personal portfolio built with semantic **HTML5**, modern **CSS3** (Custom Properties, Grid, Flexbox, Glassmorphism), and modular **Vanilla JavaScript (ES6+)** for:

**Ahmed Embarak Sadek Ahmed**  
*Communications & Electronics Engineering Senior | 5G & RF Optimization | AI Agents & Machine Learning | Cloud & Software Developer*

---

## Project Structure

```text
ahmed-portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── cv/
│   │   └── Ahmed_Embarak_CV.pdf        <-- Add your CV PDF here
│   └── images/
│       ├── profile.jpg                 <-- Add your profile portrait here
│       ├── projects/
│       │   ├── project-1.jpg
│       │   ├── project-2.jpg
│       │   ├── project-3.jpg
│       │   └── project-4.jpg
│       └── certificates/
│           ├── certificate-1.jpg
│           ├── certificate-2.jpg
│           ├── certificate-3.jpg
│           └── certificate-4.jpg
└── README.md
```

---

## 1. Local Preview

Serve the project locally with any static HTTP server (recommended so ES6 features, fonts, and fetch requests work cleanly):

```bash
# Using Python 3 (Windows / macOS / Linux)
python -m http.server 8080
```

Then open in Google Chrome:

```text
http://localhost:8080
```

---

## 2. Adding Photos, Certificates & CV

The website displays bespoke SVG/CSS geometric fallbacks until you drop your real assets into `assets/`:

1. **Profile Portrait:** Save your headshot as `assets/images/profile.jpg` (recommended square `800x800` or higher).
2. **CV PDF:** Save your resume as `assets/cv/Ahmed_Embarak_CV.pdf`. If you use a different filename, update the `href` and `download` attributes on `#downloadCvBtn` in `index.html`.
3. **Project Screenshots:** Add 16:10 images named `project-1.jpg` through `project-4.jpg` inside `assets/images/projects/`.
4. **Certificates:** Add certificate scans/photos named `certificate-1.jpg` through `certificate-4.jpg` inside `assets/images/certificates/`.
   - To add a 5th certificate later, duplicate one `<article class="certificate-card ...">` block in `index.html`, increment `data-cert-index="4"`, and point `src` / `data-cert-img` to `assets/images/certificates/certificate-5.jpg`. The Lightbox picks it up automatically.

---

## 3. Updating Contact Info, Social Links & Project Repos

Open `index.html` and search for `EDITABLE`:

- **Email:** Replace `[ADD YOUR EMAIL]` in `#contactEmailText` and `data-email` on `#copyEmailBtn`.
- **LinkedIn & GitHub:** Replace `href="#"` and `[ADD YOUR LINKEDIN URL]` / `[ADD YOUR GITHUB URL]` in the Contact section and Testimonials CTA button.
- **Phone Number:** Replace `[ADD YOUR PHONE NUMBER]` in the Contact section (optionally wrap it in `<a href="tel:+20...">`).
- **Project GitHub Links:** On each `.project-card` in `index.html`, populate `data-github="https://github.com/username/repo"` for the modal, and replace the `"GitHub · Coming Soon"` `<span>` with a real `<a href="..." target="_blank" rel="noopener noreferrer">` button.
- **Testimonials:** When you receive verified recommendations, uncomment the template block inside `#testimonials` in `index.html` and customize it.

---

## 4. Configuring the Contact Form (Formspree)

1. Create a free form at [Formspree](https://formspree.io/) and copy your form endpoint (`https://formspree.io/f/xxxxxxxx`).
2. In `index.html`, locate `<form id="contactForm" action="https://formspree.io/f/YOUR_FORM_ID" ...>` and replace `YOUR_FORM_ID` with your actual Formspree ID.
3. Until `YOUR_FORM_ID` is replaced, submitting the form displays a clear informational notice rather than faking a sent email.

---

## 5. Theme System

- **Strict Dark Mode Default:** An inline script in `<head>` reads `localStorage.getItem('aes-portfolio-theme')` before CSS loads, defaulting to `dark` on first visit with zero flash (FOUC).
- **Light Mode:** Toggling via the navbar button smoothly transitions all sections, canvas particles, modals, Lightbox, and cards via CSS Custom Properties under `[data-theme="light"]`.

---

## 6. Deployment

### GitHub Pages
1. Push this repository to GitHub (ensure `index.html` is at the repository root).
2. Go to **Settings → Pages → Build and deployment**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.

### Netlify
1. Drag and drop the root `ahmed-portfolio/` folder onto [Netlify Drop](https://app.netlify.com/drop), or connect your GitHub repository with no build command and publish directory `.`.
