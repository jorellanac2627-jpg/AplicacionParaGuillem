export type MediaCategory =
  | 'series'
  | 'peliculas'
  | 'anime'
  | 'mangas'
  | 'manhwas'
  | 'videojuegos';

export type MediaStatus =
  | 'terminado'
  | 'viendo'
  | 'leyendo'
  | 'jugando'
  | 'pendiente'
  | 'abandonado';

export type AppTab = 'inicio' | 'explorar' | 'coleccion' | 'rankings' | 'perfil';

export interface MediaItem {
  id: string;
  title: string;
  category: MediaCategory;
  coverUrl: string;
  description: string;
  genre?: string;
  creator?: string;
  year?: number;
  totalSeasons?: number;
  totalEpisodes?: number;
  seasonsWatched?: number;
  episodesWatched?: number;
  rating: number | null; // 1 to 10
  review: string;
  status: MediaStatus;
  startDate: string;
  endDate: string;
  isFavorite: boolean;
  inCollection: boolean;
  isCustom?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterRankItem {
  id: string;
  name: string;
  sourceTitle: string;
  categoryLabel: string;
  rating: number; // 1 to 10
  note: string;
}

export interface CustomRankingEntry {
  id: string;
  mediaId?: string;
  title: string;
  subtitle: string;
  rating: number; // 1 to 10
  note?: string;
  coverUrl?: string;
}

export interface CustomRankingList {
  id: string;
  title: string;
  description: string;
  entries: CustomRankingEntry[];
  createdAt: string;
}

export interface UserProfile {
  name: string;
  bio: string;
  avatarUrl: string;
}

export interface AppState {
  items: MediaItem[];
  characters: CharacterRankItem[];
  customRankings: CustomRankingList[];
  profile: UserProfile;
}

export const CATEGORY_LABELS: Record<MediaCategory, string> = {
  series: 'Series',
  peliculas: 'Películas',
  anime: 'Anime',
  mangas: 'Mangas',
  manhwas: 'Manhwas',
  videojuegos: 'Videojuegos',
};

export const CATEGORY_ORDER: MediaCategory[] = [
  'series',
  'peliculas',
  'anime',
  'mangas',
  'manhwas',
  'videojuegos',
];

export const STATUS_LABELS: Record<MediaStatus, string> = {
  terminado: 'Terminado',
  viendo: 'Viendo',
  leyendo: 'Leyendo',
  jugando: 'Jugando',
  pendiente: 'Pendiente',
  abandonado: 'Abandonado',
};

export const STATUS_ORDER: MediaStatus[] = [
  'terminado',
  'viendo',
  'leyendo',
  'jugando',
  'pendiente',
  'abandonado',
];
