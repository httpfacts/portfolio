# Anjali Shukla | 3D Engineering Portfolio

Complete static HTML, CSS and JavaScript website. Three.js and the software-rendered Canvas 3D fallback are included locally. No Node.js build, npm installation, API key or backend is required. All website files and local assets are included.

## Preview on Windows

1. Extract the entire ZIP into a folder.
2. Open PowerShell or VS Code's terminal in that folder.
3. Run `py -m http.server 8080` (or `python -m http.server 8080`).
4. Visit http://localhost:8080. Use an HTTP server rather than opening index.html directly, because JavaScript module imports may be blocked by file://.

## Deploy a static website

- GitHub Pages: create a repository, upload the extracted contents (including index.html, assets/ and vendor/) to its root, and configure Pages to publish the main branch root. The included .nojekyll file disables Jekyll processing. GitHub may require a public repository depending on your plan. Review the included résumé and contact details before making public.
- Other static hosting: publish the extracted folder as the site root. No build command is needed. Keep directory structure intact.

## Customize

- index.html: greeting, About section, credentials, project text, and social links.
- styles.css: visual design and responsive layouts.
- engine.js: interactive 3D engineering stack with WebGL and Canvas fallback.
- app.js: NEXUS illustrative simulation, command palette, interactive sections.
- assets/: genuine project recording screenshots, architecture illustrations, badges and reproducible command transcript.
- vendor/: locally vendored Three.js modules and license.
- Anjali_Shukla_Cloud_DevOps_Resume.pdf: downloadable résumé (replace with your latest version at the same filename).

The NEXUS simulation is an illustration, not a live GitHub integration. The credential links and the source repository lead to their respective external services.
