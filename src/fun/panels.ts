import {about, projects, smallBuilds, skills, interests } from '../content';
import { NEW_TAB } from '../links';
import { ISLAND_LABELS, type IslandName } from './names';
import { socialLinks } from '../social';

// The text panel for each stop, built from content.ts.
// Stop order on each island matches the order of its list in content.ts.

interface PanelDef { island: IslandName; stop: number; label: string; html: string; }

const go = (to: IslandName, text: string) => `<button class="go" data-go="${to}">${text}</button>`;
const ext = (href: string, label: string) => `<a href="${href}" ${NEW_TAB}>${label} ↗</a>`;
const soft = (text: string) => (text.startsWith('[') ? `<p class="soft">${text}</p>` : `<p>${text}</p>`);
const next = (to: IslandName) => go(to, `Jump to ${ISLAND_LABELS[to]}`);

function definitions(): PanelDef[] {
  const defs: PanelDef[] = [];

  defs.push({
    island: 'cliff', stop: 0, label: 'About me',
    html: `<h1>About me</h1>${about.paragraphs.map(p => `<p>${p}</p>`).join('')}<p class="soft">${about.footnote}</p><p>${go('projects', 'See my projects')}</p>`,
  });

  projects.forEach((p, i) => defs.push({
    island: 'projects', stop: i, label: p.name,
    html: `<h2>${p.name}</h2>${p.status ? `<p class="soft">${p.status}</p>` : ''}<p>${p.summary}</p><p class="soft">${p.stack}</p>${p.link ? `<p class="links">${ext(p.link.href, p.link.label)}</p>` : ''}`,
  }));
  defs.push({
    island: 'projects', stop: projects.length, label: 'Small builds',
    html: `<h2>Small builds</h2>${smallBuilds.map(b => `<p>${ext(b.link.href, b.name)}<br><span class="soft">${b.summary}</span></p>`).join('')}<p>${next('skills')}</p>`,
  });

  skills.forEach((s, i) => defs.push({
    island: 'skills', stop: i, label: s.label,
    html: `<h2>${s.label}</h2><p>${s.items}</p>${i === skills.length - 1 ? `<p>${next('interests')}</p>` : ''}`,
  }));

  interests.forEach((it, i) => defs.push({
    island: 'interests', stop: i, label: it.name,
    html: `<h2>${it.name}</h2>${soft(it.text)}${i === interests.length - 1 ? `<p>${next('contact')}</p>` : ''}`,
  }));

  defs.push({
    island: 'contact', stop: 0, label: 'Contact',
    html: `<h2>Say hello!</h2>${socialLinks('social social-lg')}<p>${go('cliff', 'Back to about me')}</p>`,
  });
  return defs;
}

/** Renders every panel plus the "en route" line. Returns the stop panels and the en-route panel. */
export function renderPanels(container: HTMLElement): { panels: HTMLElement[]; enroute: HTMLElement } {
  container.innerHTML =
    `<section class="panel enroute" aria-live="polite"><p>En route to your next stop!</p></section>` +
    definitions().map(d => `<section class="panel" data-island="${d.island}" data-stop="${d.stop}" aria-label="${d.label}">${d.html}</section>`).join('');
  return {
    panels: [...container.querySelectorAll<HTMLElement>('.panel:not(.enroute)')],
    enroute: container.querySelector<HTMLElement>('.panel.enroute')!,
  };
}
