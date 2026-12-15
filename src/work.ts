import { socialLinks } from './social';
import { NEW_TAB } from './links';
import { profile, projects, smallBuilds, skills, education, availability } from './content';

// Builds the Work page from content.ts.
// The copy is our own, so building HTML strings is fine here.
// If you ever show text from users or an API, use textContent instead.

const row = (title: string, body: string, cls = '') =>
  `<section class="row"><h2>${title}</h2><div class="body ${cls}">${body}</div></section>`;

const linkHtml = (href: string, label: string) => `<a class="meta" href="${href}" ${NEW_TAB}>${label} ↗</a>`;

export function renderWork(root: HTMLElement): void {
  // Each project shows its island landmark, from public/landmarks/<landmark>.png (and -dark.png)
  const projectRows = projects.map(p => `
    <div class="proj">
      <div class="drawing" aria-hidden="true">
        <img class="light" src="/landmarks/${p.landmark}.png" alt="" loading="lazy">
        <img class="dark" src="/landmarks/${p.landmark}-dark.png" alt="" loading="lazy">
      </div>
      <div class="head">
        <h3>${p.name}${p.status ? ` <span class="meta">${p.status}</span>` : ''}</h3>
        ${p.link ? linkHtml(p.link.href, p.link.label) : ''}
      </div>
      <p>${p.summary}</p>
      <p class="meta">${p.stack}</p>
    </div>`).join('');

  const buildRows = smallBuilds.map(b => `
    <div class="proj">
      <div class="head"><h3>${b.name}</h3>${linkHtml(b.link.href, b.link.label)}</div>
      <p class="soft">${b.summary}</p>
    </div>`).join('');

  root.innerHTML = `
    <section class="hero">
      <h1>${profile.headline}</h1>
      <p class="lede">${profile.subline}</p>
    </section>
    <div>
      ${row('Projects', projectRows, 'projgrid')}
      ${row('Small builds', buildRows, 'tight')}
      <section class="row"><h2>Skills</h2><dl class="body skills">${skills.map(s => `<div><dt>${s.label}</dt><dd>${s.items}</dd></div>`).join('')}</dl></section>
      ${row('Education', `<p class="strong">${education.school}</p><p class="soft">${education.detail}</p>`, 'flush')}
      <section class="row"><h2>Availability</h2><p class="body">${availability}</p></section>
      <section class="row"><h2>Contact</h2><div class="body">${socialLinks('social social-lg')}</div></section>
    </div>
    <footer class="foot">
      <span>${profile.copyright}</span>
      <nav aria-label="Footer"><a href="mailto:${profile.email}">Email</a><a href="${profile.github}" ${NEW_TAB}>GitHub ↗</a><button class="totop">Back to top ↑</button></nav>
    </footer>`;
}

/** The footer at the end of each island in Fun. */
export function renderEndFooter(root: HTMLElement): void {
  root.innerHTML = `<div class="in">
    <span>${profile.copyright}</span>
    <nav aria-label="Footer"><a href="mailto:${profile.email}">Email</a><a href="${profile.github}" ${NEW_TAB}>GitHub ↗</a><button class="totop">Back to top ↑</button></nav>
  </div>`;
}
