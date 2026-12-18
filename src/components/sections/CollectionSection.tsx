import React, { useMemo, useState } from 'react';
import { Calendar, Heart, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MediaCategory,
  MediaItem,
  MediaStatus,
  STATUS_LABELS,
  STATUS_ORDER,
} from '../../types/media';
import { formatShortDate } from '../../utils/storage';
import { PosterImage } from '../common/PosterImage';

interface CollectionSectionProps {
  items: MediaItem[];
  onOpenItem: (item: MediaItem) => void;
  onUpdateStatus: (id: string, status: MediaStatus) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onOpenAddModal: () => void;
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  items,
  onOpenItem,
  onUpdateStatus,
  onToggleFavorite,
  onDeleteItem,
  onOpenAddModal,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | MediaStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MediaCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const collectionItems = useMemo(
    () => items.filter((item) => item.inCollection),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collectionItems
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (
          q &&
          !`${item.title} ${item.genre || ''} ${item.review}`.toLowerCase().includes(q)
        )
          return false;
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [collectionItems, statusFilter, categoryFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-400/15 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Mi Colección
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            <span className="font-mono-num text-slate-200">{collectionItems.length}</span> títulos
            guardados sin duplicados. Edita estados, fechas y puntuaciones en cualquier momento.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574] sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo registro</span>
        </button>
      </div>

      {/* Status filter tabs */}
      <div
        role="tablist"
        aria-label="Filtrar por estado"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-400/15 bg-[#0B172E] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            statusFilter === 'all'
              ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
              : 'text-slate-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          Todos ({collectionItems.length})
        </button>
        {STATUS_ORDER.map((st) => {
          const count = collectionItems.filter((i) => i.status === st).length;
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(st)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {STATUS_LABELS[st]} ({count})
            </button>
          );
        })}
      </div>

      {/* Secondary search & category dropdown */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar en tu colección..."
            className="min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | MediaCategory)}
          aria-label="Filtrar colección por categoría"
          className="min-h-[44px] rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-xs font-medium text-slate-200 focus:border-[#D4AF37] focus:outline-none"
        >
          <option value="all">Todas las categorías</option>
          {CATEGORY_ORDER.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      {/* Collection List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-10 text-center">
          <p className="text-sm text-slate-300">
            No hay títulos registrados con los filtros seleccionados.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#060E1E]"
          >
            Añadir a mi colección
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-400/15 overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0B172E]">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 p-4 transition-colors hover:bg-[#10203F]/50 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border border-slate-400/20 bg-[#060E1E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] sm:w-20"
                >
                  <PosterImage
                    src={item.coverUrl}
                    title={item.title}
                    category={item.category}
                    year={item.year}
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className="font-display text-left text-base font-semibold text-white transition-colors hover:text-[#F3D574] sm:text-lg"
                  >
                    {item.title}
                  </button>

                  {/* Unboxed metadata */}
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                    <span className="text-[#F3D574]">{CATEGORY_LABELS[item.category]}</span>
                    {item.genre && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.genre}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                      {item.rating !== null ? `${item.rating}/10` : 'Sin puntuar'}
                    </span>
                    {(item.category === 'series' || item.category === 'anime') &&
                      ((item.seasonsWatched ?? 0) > 0 || (item.episodesWatched ?? 0) > 0) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num text-slate-300">
                            Temp. {item.seasonsWatched ?? 0} · Ep. {item.episodesWatched ?? 0}
                          </span>
                        </>
                      )}
                    {(item.startDate || item.endDate) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {formatShortDate(item.startDate)} → {formatShortDate(item.endDate)}
                        </span>
                      </>
                    )}
                  </div>

                  {item.review && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {item.review}
                    </p>
                  )}
                </div>
              </div>

              {/* Quick actions */}
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <select
                  value={item.status}
                  onChange={(e) => onUpdateStatus(item.id, e.target.value as MediaStatus)}
                  aria-label={`Estado de ${item.title}`}
                  className="min-h-[40px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-[#D4AF37] focus:outline-none"
                >
                  {STATUS_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.id)}
                  aria-label={item.isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 transition-colors hover:border-[#D4AF37]/50"
                >
                  <Heart
                    className={`h-4 w-4 ${item.isFavorite ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenItem(item)}
                  aria-label={`Editar ficha de ${item.title}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 transition-colors hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteItem(item.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[40px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Eliminar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] px-2 text-xs text-slate-400 hover:text-white"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Eliminar ${item.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-400 transition-colors hover:border-red-400/40 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
