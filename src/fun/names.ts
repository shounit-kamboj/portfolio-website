// The islands, in visiting order. Kept free of Three.js so main.ts stays small.
export const ISLAND_NAMES = ['cliff', 'projects', 'skills', 'interests', 'contact'] as const;
export type IslandName = (typeof ISLAND_NAMES)[number];

export const ISLAND_LABELS: Record<IslandName, string> = {
  cliff: 'about me',
  projects: 'projects',
  skills: 'skills',
  interests: 'interests',
  contact: 'contact',
};

/** URL hash for an island: #fun is the cliff, the rest are #fun-<name>. */
export const hashFor = (name: IslandName): string => (name === 'cliff' ? 'fun' : `fun-${name}`);

export function islandFromHash(hash: string): IslandName | null {
  if (hash === 'fun') return 'cliff';
  const name = hash.slice(4) as IslandName;
  return hash.startsWith('fun-') && ISLAND_NAMES.includes(name) ? name : null;
}
