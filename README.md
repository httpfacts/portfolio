# Anjali Shukla | Cloud & DevOps Engineering Portfolio

Interactive engineering portfolio focused on cloud infrastructure, delivery automation, and AI-assisted tooling.

**Live site:** [View portfolio](https://portfolio-theta-bice-60.vercel.app/)

## Features

- Interactive, rotatable and explodable 3D engineering stack (Three.js with a Canvas fallback).
- NEXUS project showcase, original product screenshots, and reproducible policy classifier evidence.
- Cloud architecture illustrations, verified AWS credentials, and a downloadable résumé.
- Accessible, responsive layout and keyboard-accessible command palette.

## Project structure

```text
portfolio/
├── index.html
├── src/
│   ├── app.js          # UI, project simulation, command palette
│   ├── engine.js       # WebGL and Canvas 3D engine
│   └── styles.css      # Layout, visual design, responsiveness
├── assets/
│   ├── images/         # Screenshots, badges, diagrams, favicon
│   ├── documents/      # Downloadable one-page résumé
│   └── evidence/       # Reproducible NEXUS CLI transcript
├── vendor/             # Locally vendored Three.js and MIT license
├── .gitattributes      # First-party code vs vendored libraries
├── .nojekyll           # GitHub Pages static deployment
└── README.md
```

## Run locally

No dependency installation, backend, API keys, or build command required.

```powershell
py -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080). Serve over HTTP rather than opening index.html directly, because browser module imports may be blocked under file://.

## Deployment

- **Vercel:** Framework Preset: Other. Leave the build command empty and serve the repository root. The static files can be served directly.
- **GitHub Pages:** Publish the main branch, root folder. Relative paths support project-site URLs.

## Maintenance

Update the résumé at `assets/documents/Anjali_Shukla_Cloud_DevOps_Resume.pdf`; the website's download buttons use this path. Edit `index.html` for content and `src/` for styling and behavior.

NEXUS screenshots and classifier transcripts show actual project work; the interactive NEXUS simulation is illustrative and does not connect to live GitHub repositories. Illustrative architecture graphics are labeled. The Three.js license is in `vendor/THREE-LICENSE.txt`.
