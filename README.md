# Shounit Kamboj, portfolio

My personal site, with two ways to browse it: a fast one-page résumé, and an interactive 3D world of floating islands.

**Live site:** [your-domain-here](https://your-domain-here)

![Work mode](docs/work-mode.png)

## Two modes

**Work** is the default: everything a recruiter needs on one page. It has projects with stack and links, skills, education, availability and contact, and it loads without any 3D code.

    **Fun** turns the same page into ink-line floating islands. A small red person jumps between islands for About me, Projects, Skills, Interests and Contact. Scrolling walks him from stop to stop, and each stop opens a short panel.

![Fun mode overview](docs/fun-mode.png)

![The projects island](docs/fun-projects.png)

## Built with

TypeScript, Vite, Three.js, Lenis (smooth scrolling) and Tabler Icons. It's a static site deployed from GitHub, with no framework, server or database.

## How it's built

- **One content file drives both modes.** Every word lives in `src/content.ts`. Adding a project there updates the Work grid, and also adds a new stop to the projects island, spaced evenly around it with its own path and panel.
- **The 3D only loads when it's needed.** Three.js and the island code are split into a separate bundle that downloads the first time someone opens Fun, so Work stays light.
- **The camera is driven by scroll.** Each island's scroll range is mapped to a timeline of "stand at a stop" and "walk to the next" segments. Every frame, the lifter and the camera ease toward the current point, and the matching panel fades in.
- **One set of colours for the page and the 3D.** The light and dark themes are CSS variables, and the WebGL scene reads those same variables, so switching theme recolours the page and the 3D world together.
- **Routing works without a server.** Each mode and island has its own URL hash (`#fun-projects`), so links can be shared, the back button works, and the page never reloads.
- **The Work drawings come from the 3D code.** The small drawing beside each project is a render of that project's 3D landmark from the islands, so the two modes always match.
- **Accessible by default.** It respects reduced-motion settings (no smooth scroll or animations), uses real buttons and links with labels, keeps decorative images hidden from screen readers, and works on phone-sized screens.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
```

## Contact

- [GitHub](https://github.com/shounit-kamboj)
- [LinkedIn](https://www.linkedin.com/in/shounit-kamboj-456998261)
- shoun7777@gmail.com
