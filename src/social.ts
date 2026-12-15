import githubSvg from '@tabler/icons/outline/brand-github.svg?raw';
import linkedinSvg from '@tabler/icons/outline/brand-linkedin.svg?raw';
import mailSvg from '@tabler/icons/outline/mail.svg?raw';
import { profile } from './content';
import { NEW_TAB } from './links';

// Icon links for GitHub, LinkedIn and email, used in the header and the Work Contact row.
// Icons are Tabler's outline set (MIT), imported as raw SVG text by Vite.

const icon = (svg: string) => svg.replace(/class="[^"]*"/, 'class="icon" aria-hidden="true" focusable="false"');

export function socialLinks(cls = 'social'): string {
  return `<span class="${cls}">
    <a href="${profile.github}" aria-label="GitHub" title="GitHub" ${NEW_TAB}>${icon(githubSvg)}</a>
    <a href="${profile.linkedin}" aria-label="LinkedIn" title="LinkedIn" ${NEW_TAB}>${icon(linkedinSvg)}</a>
    <a href="mailto:${profile.email}" aria-label="Email ${profile.email}" title="${profile.email}">${icon(mailSvg)}</a>
  </span>`;
}
