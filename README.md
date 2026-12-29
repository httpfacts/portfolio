# Anjali Shukla — Engineering Portfolio

A dependency-free, responsive static portfolio with a command palette and interactive project demos. All demo outputs are explicitly illustrative; no live cloud or GitHub service is contacted.

## Run locally

Open `dist/index.html` in a browser, or from the project folder run:

```sh
python -m http.server 8080 --directory dist
```

Then visit http://localhost:8080. To deploy using any static hosting service, publish the contents of `dist/`. No environment variables, build steps or API keys are required.

- Ctrl+K / Cmd+K: open command palette.
- Project cards: open interactive system drawers.
- Resume: PDF in dist; LaTeX source in project directory.
- All content lives in `dist/index.html`, styling in `dist/styles.css`, behavior in `dist/app.js`.

Credential notes: Azure is marked as planned pending a confirmed pass; titles come from the existing résumé. NEXUS is the sole featured project; its interactive simulation does not create actual pull requests. Other projects can be added later. The downloaded résumé is a phone-redacted version of the existing LaTeX résumé.
