import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MediaCategory,
  MediaItem,
} from '../../types/media';
import { MediaCard } from '../common/MediaCard';

interface ExploreSectionProps {
  items: MediaItem[];
  onOpenItem: (item: MediaItem) => void;
  onToggleFavorite: (id: string) => void;
  onAddToCollection: (id: string) => void;
  onOpenAddModal: () => void;
}

type SortOption = 'recent' | 'rating_desc' | 'title_asc';

export const ExploreSection: React.FC<ExploreSectionProps> = ({
  items,
  onOpenItem,
  onToggleFavorite,
  onAddToCollection,
  onOpenAddModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | MediaCategory>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPendingCatalog, setOnlyPendingCatalog] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const availableGenres = useMemo(() => {
    const genreSet = new Set<string>();
    items.forEach((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return;
      if (!item.genre) return;
      item.genre
        .split('·')
        .map((g) => g.trim())
        .filter(Boolean)
        .forEach((g) => genreSet.add(g));
    });
    return Array.from(genreSet).sort((a, b) => a.localeCompare(b, 'es'));
  }, [items, selectedCategory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedGenre !== 'all') {
        const itemGenres = (item.genre || '')
          .split('·')
          .map((g) => g.trim().toLowerCase());
        if (!itemGenres.includes(selectedGenre.toLowerCase())) return false;
      }
      if (onlyPendingCatalog && item.inCollection) return false;
      if (q) {
        const hay = `${item.title} ${item.genre || ''} ${item.creator || ''} ${item.description} ${item.year || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'rating_desc') {
        return (b.rating ?? -1) - (a.rating ?? -1);
      }
      if (sortBy === 'title_asc') {
        return a.title.localeCompare(b.title, 'es');
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [items, selectedCategory, selectedGenre, searchQuery, onlyPendingCatalog, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-400/15 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Explorar catálogo
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Incluye títulos de ejemplo editables y todas las obras que añadas personalmente.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg border border-[#D4AF37]/50 bg-[#0B172E] px-4 py-2 text-xs font-semibold text-[#F3D574] transition-colors hover:border-[#D4AF37] hover:bg-[#10203F] sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Añadir título personalizado</span>
        </button>
      </div>

      {/* Category tabs */}
      <div
        role="tablist"
        aria-label="Filtrar por categoría"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-400/15 bg-[#0B172E] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => {
            setSelectedCategory('all');
            setSelectedGenre('all');
          }}
          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
              : 'text-slate-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          Todas ({items.length})
        </button>
        {CATEGORY_ORDER.map((cat) => {
          const count = items.filter((i) => i.category === cat).length;
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedGenre('all');
              }}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título, género, año o creador..."
            aria-label="Buscar títulos en el catálogo"
            className="min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {availableGenres.length > 0 && (
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              aria-label="Filtrar por género"
              className="min-h-[44px] rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#D4AF37] focus:outline-none"
            >
              <option value="all">Todos los géneros</option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setOnlyPendingCatalog((prev) => !prev)}
            aria-pressed={onlyPendingCatalog}
            className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              onlyPendingCatalog
                ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D574]'
                : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:text-white'
            }`}
          >
            Solo no guardados
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Ordenar catálogo"
            className="min-h-[44px] rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="recent">Más recientes</option>
            <option value="rating_desc">Mayor puntuación</option>
            <option value="title_asc">Alfabético (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-10 text-center">
          <p className="text-sm text-slate-300">
            No se encontraron títulos que coincidan con tu búsqueda actual.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Crear nuevo título</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredItems.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onOpen={onOpenItem}
              onToggleFavorite={onToggleFavorite}
              onAddToCollection={onAddToCollection}
              showCollectionAction
            />
          ))}
        </div>
      )}
    </div>
  );
};
