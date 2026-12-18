import React from 'react';
import { Heart, Plus, Star, Check } from 'lucide-react';
import { CATEGORY_LABELS, MediaItem, STATUS_LABELS } from '../../types/media';
import { PosterImage } from './PosterImage';

interface MediaCardProps {
  item: MediaItem;
  onOpen: (item: MediaItem) => void;
  onToggleFavorite?: (id: string) => void;
  onAddToCollection?: (id: string) => void;
  showCollectionAction?: boolean;
  rankIndex?: number;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  onOpen,
  onToggleFavorite,
  onAddToCollection,
  showCollectionAction = false,
  rankIndex,
}) => {
  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-slate-400/15 bg-[#0B172E] transition-transform duration-200 group-hover:-translate-y-1 group-hover:border-[#D4AF37]/45">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          aria-label={`Abrir ficha de ${item.title}`}
        >
          <PosterImage
            src={item.coverUrl}
            title={item.title}
            category={item.category}
            year={item.year}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B17]/90 via-[#050B17]/20 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
        </button>

        {typeof rankIndex === 'number' && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex h-7 min-w-[28px] items-center justify-center rounded-md bg-[#060E1E]/90 px-1.5 font-mono-num text-xs font-semibold text-[#F3D574] backdrop-blur-sm border border-[#D4AF37]/40">
            #{rankIndex}
          </div>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            aria-label={item.isFavorite ? `Quitar ${item.title} de favoritos` : `Marcar ${item.title} como favorito`}
            className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#060E1E]/75 text-slate-200 backdrop-blur-sm transition-colors hover:bg-[#060E1E] hover:text-[#F3D574] focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
          >
            <Heart
              className={`h-4 w-4 ${item.isFavorite ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-slate-300'}`}
              aria-hidden="true"
            />
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          {item.rating !== null ? (
            <div className="flex items-center gap-1 font-mono-num text-xs font-semibold text-[#F3D574]">
              <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
              <span>{item.rating}/10</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-300/80">Sin puntuar</span>
          )}
          {item.year ? (
            <span className="font-mono-num text-[11px] text-slate-300/80">{item.year}</span>
          ) : null}
        </div>
      </div>

      <div className="mt-2.5 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="text-left text-sm font-semibold leading-snug text-slate-100 transition-colors hover:text-[#F3D574] line-clamp-1"
        >
          {item.title}
        </button>

        {/* Zero-Pill Metadata: clean unboxed text separated by middot */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="truncate">{CATEGORY_LABELS[item.category]}</span>
          {item.inCollection ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-slate-300">{STATUS_LABELS[item.status]}</span>
            </>
          ) : item.genre ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-slate-400">{item.genre.split('·')[0].trim()}</span>
            </>
          ) : null}
        </div>

        {showCollectionAction && onAddToCollection && (
          <div className="mt-1.5">
            {item.inCollection ? (
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:text-[#F3D574]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>En mi colección</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAddToCollection(item.id)}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-[#F3D574]"
              >
                <Plus className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>Guardar en colección</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
