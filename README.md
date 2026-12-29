# Anjali Shukla · Cloud & DevOps Portfolio

Personal portfolio of an M.Sc. Computer Science student in Mumbai, open to entry-level Cloud, DevOps and Platform Engineering roles.

## Highlights

- **NEXUS:** a policy-driven governance layer for self-healing CI/CD pipelines. Safe fixes become automatic PRs, while sensitive changes go to human review.
- **Published research:** [NEXUS paper, JETIR, September 2026](https://jetir.org/viewpaperforall.php?paper=JETIR2609182)
- **Interactive UI:** command palette (`Ctrl+K` / `Cmd+K`) and project drawers.

> The demos on the site are illustrative simulations. They do not connect to live cloud or GitHub services.

## Tech

Plain HTML, CSS and JavaScript. No dependencies, build step or API keys.

## Run locally

```sh
python -m http.server 8080 --directory dist
```

Open http://localhost:8080

## Deploy on Vercel

Import the repo, choose the **Other** preset, set Root Directory to `dist` and leave the build command empty.

## Structure

```
dist/
  index.html   content
  styles.css   styling
  app.js       behaviour
  *.pdf        résumé
*.tex          résumé source
```

## Contact

[LinkedIn](https://www.linkedin.com/in/anjalishukla2609/) · [GitHub](https://github.com/httpfacts) · shuklaanjali059@gmail.com