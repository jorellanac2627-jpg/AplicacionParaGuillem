import { SEED_STATE, SERIES_CATALOG_SEED } from '../data/seedData';
import { AppState, MediaCategory, MediaItem } from '../types/media';

const STORAGE_KEY = 'blue_rank_app_state_v1';

export function normalizeTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function isSameSeriesAlias(existing: MediaItem, seedItem: MediaItem): boolean {
  if (existing.category !== seedItem.category) return false;
  if (existing.id === seedItem.id) return true;
  const a = normalizeTitle(existing.title);
  const b = normalizeTitle(seedItem.title);
  if (a === b) return true;
  // Avoid duplicating Game of Thrones / Juego de Tronos from prior seed
  if (
    seedItem.id === 'seed-game-of-thrones' &&
    (a === 'juego de tronos' || a === 'game of thrones')
  ) {
    return true;
  }
  return false;
}

function mergeCatalogSeries(existingItems: MediaItem[]): MediaItem[] {
  const result = [...existingItems];

  for (const seedSeries of SERIES_CATALOG_SEED) {
    const matchIdx = result.findIndex((item) => isSameSeriesAlias(item, seedSeries));
    if (matchIdx === -1) {
      result.push(seedSeries);
    } else {
      // Enrich missing metadata (genre, official poster, season/episode totals) without touching user ratings, reviews, or status
      const current = result[matchIdx];
      result[matchIdx] = {
        ...current,
        title:
          current.id === 'seed-game-of-thrones' &&
          normalizeTitle(current.title) === 'juego de tronos'
            ? 'Game of Thrones'
            : current.title,
        coverUrl: current.coverUrl || seedSeries.coverUrl,
        genre: current.genre || seedSeries.genre,
        totalSeasons: current.totalSeasons ?? seedSeries.totalSeasons,
        totalEpisodes: current.totalEpisodes ?? seedSeries.totalEpisodes,
        year: current.year ?? seedSeries.year,
        creator: current.creator || seedSeries.creator,
      };
    }
  }

  return result;
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return SEED_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const baseItems = Array.isArray(parsed.items) ? parsed.items : SEED_STATE.items;
    const mergedItems = mergeCatalogSeries(baseItems);
    const nextState: AppState = {
      items: mergedItems,
      characters: Array.isArray(parsed.characters) ? parsed.characters : SEED_STATE.characters,
      customRankings: Array.isArray(parsed.customRankings)
        ? parsed.customRankings
        : SEED_STATE.customRankings,
      profile: parsed.profile?.name ? parsed.profile : SEED_STATE.profile,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return nextState;
  } catch {
    return SEED_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('No se pudo guardar en localStorage:', err);
  }
}

export function resetToSeedState(): AppState {
  saveAppState(SEED_STATE);
  return SEED_STATE;
}

export function findDuplicateMedia(
  items: MediaItem[],
  title: string,
  category: MediaCategory,
  excludeId?: string
): MediaItem | undefined {
  const norm = normalizeTitle(title);
  return items.find(
    (item) =>
      item.id !== excludeId &&
      normalizeTitle(item.title) === norm &&
      item.category === category
  );
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export async function fileToCompressedDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Archivo de imagen no válido.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
