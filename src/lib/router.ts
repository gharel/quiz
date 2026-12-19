import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { readLibraryScroll, writeLibraryScroll } from './libraryMemory';

/** Routes de l'application (ancre #/…, compatible GitHub Pages). */
export type Route =
  | { name: 'library' }
  | { name: 'quiz'; id: string }
  | { name: 'edit'; id?: string }
  | { name: 'host'; id: string }
  | { name: 'solo'; id: string }
  | { name: 'shared'; data: string }
  | { name: 'join'; code?: string }
  | { name: 'results' }
  | { name: 'result'; id: string }
  | { name: 'notfound' };

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(query);
  const [a, b, c] = parts;
  if (!a) return { name: 'join' };
  if (a === 'bibliotheque') return { name: 'library' };
  if (a === 'quiz' && b && c === 'modifier') return { name: 'edit', id: b };
  if (a === 'quiz' && b) return { name: 'quiz', id: b };
  if (a === 'creer') return { name: 'edit' };
  if (a === 'direct' && b) return { name: 'host', id: b };
  if (a === 'solo' && b) return { name: 'solo', id: b };
  if (a === 'partage') return { name: 'shared', data: params.get('q') ?? '' };
  if (a === 'rejoindre') return { name: 'join', code: b ?? params.get('code') ?? undefined };
  if (a === 'resultats' && b) return { name: 'result', id: b };
  if (a === 'resultats') return { name: 'results' };
  return { name: 'notfound' };
}

/**
 * Défilement : une page qui s'ouvre (fiche d'un quiz, autre fiche) part du haut ; en revenant
 * d'une fiche à la bibliothèque (lien, onglet, bouton Retour), on retrouve la position quittée.
 * La position de la bibliothèque est suivie en continu : au changement d'adresse, le navigateur
 * a parfois déjà défilé, trop tard pour la lire.
 */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  const current = useRef(route);
  const pending = useRef<number | null>(null);
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const on = () => {
      const next = parseHash(location.hash);
      pending.current = current.current.name === 'quiz' && next.name === 'library' ? readLibraryScroll() : 0;
      current.current = next;
      setRoute(next);
    };
    const track = () => {
      if (parseHash(location.hash).name === 'library') writeLibraryScroll(window.scrollY);
    };
    window.addEventListener('hashchange', on);
    window.addEventListener('scroll', track, { passive: true });
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('scroll', track);
    };
  }, []);
  // Après le rendu de la nouvelle page, avant qu'elle ne s'affiche.
  useLayoutEffect(() => {
    const y = pending.current;
    if (y === null) return;
    pending.current = null;
    window.scrollTo(0, y);
  }, [route]);
  return route;
}

export const href = {
  library: () => '#/bibliotheque',
  quiz: (id: string) => `#/quiz/${encodeURIComponent(id)}`,
  edit: (id?: string) => (id ? `#/quiz/${encodeURIComponent(id)}/modifier` : '#/creer'),
  host: (id: string) => `#/direct/${encodeURIComponent(id)}`,
  solo: (id: string) => `#/solo/${encodeURIComponent(id)}`,
  join: (code?: string) => (code ? `#/rejoindre/${code}` : '#/'),
  results: () => '#/resultats',
  result: (id: string) => `#/resultats/${encodeURIComponent(id)}`,
};

export const navigate = (h: string) => {
  location.hash = h.replace(/^#/, '');
};

/** URL absolue de l'application (pour les liens de partage et le QR code). */
export const appUrl = () => `${location.origin}${location.pathname}`;
