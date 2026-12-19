/**
 * Mémoire de la bibliothèque pour la session : filtres et défilement, retrouvés au retour
 * d'une fiche (lien « Bibliothèque », onglet, bouton Retour du navigateur, suppression).
 */
export interface LibraryFilters {
  cat: string;
  query: string;
  sort: 'title' | 'recent' | 'questions';
  origin: 'all' | 'mine' | 'import' | 'example';
  level: number;
}

const KEY = 'skq.bibliotheque';
const DEFAULTS: LibraryFilters = { cat: '', query: '', sort: 'title', origin: 'all', level: 0 };

interface Memory extends LibraryFilters {
  y: number;
}

function read(): Memory {
  try {
    const m = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<Memory> | null;
    return { ...DEFAULTS, y: 0, ...(m && typeof m === 'object' ? m : {}) };
  } catch {
    return { ...DEFAULTS, y: 0 };
  }
}

function write(m: Memory) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    /* stockage plein ou refusé */
  }
}

/** Derniers filtres de la bibliothèque. */
export const readLibraryFilters = (): LibraryFilters => {
  const { y: _y, ...f } = read();
  return f;
};

export const writeLibraryFilters = (f: LibraryFilters) => write({ ...read(), ...f });

/** Dernière position de défilement de la bibliothèque. */
export const readLibraryScroll = () => read().y;

export const writeLibraryScroll = (y: number) => write({ ...read(), y: Math.round(y) });
