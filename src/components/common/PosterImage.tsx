import React, { useState } from 'react';
import { BookOpen, Film, Gamepad2, Sparkles, Tv } from 'lucide-react';
import { CATEGORY_LABELS, MediaCategory } from '../../types/media';

interface PosterImageProps {
  src?: string;
  title: string;
  category?: MediaCategory;
  year?: number;
  className?: string;
}

const CategoryIcon: React.FC<{ category?: MediaCategory }> = ({ category }) => {
  const cls = 'h-7 w-7 text-[#D4AF37]/75';
  switch (category) {
    case 'peliculas':
      return <Film className={cls} aria-hidden="true" />;
    case 'series':
      return <Tv className={cls} aria-hidden="true" />;
    case 'videojuegos':
      return <Gamepad2 className={cls} aria-hidden="true" />;
    case 'mangas':
    case 'manhwas':
      return <BookOpen className={cls} aria-hidden="true" />;
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
};

export const PosterImage: React.FC<PosterImageProps> = ({
  src,
  title,
  category,
  year,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || hasError;

  if (!showFallback) {
    return (
      <img
        src={src}
        alt={`Portada de ${title}`}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F2144] via-[#09142B] to-[#050B17] p-4 ${className}`}
    >
      {/* Subtle architectural gold hairline frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#D4AF37]/20" />

      <div className="relative z-10 flex items-center justify-between text-[11px] font-medium text-[#D4AF37]/80">
        <span className="truncate">{category ? CATEGORY_LABELS[category] : 'Archivo'}</span>
        {year ? <span className="font-mono-num">{year}</span> : null}
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center gap-3 px-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/25 bg-[#060E1E]/60">
          <CategoryIcon category={category} />
        </div>
        <p className="font-display line-clamp-3 text-base font-semibold leading-snug text-slate-100">
          {title}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-center">
        <span className="text-[10px] tracking-[0.18em] text-[#D4AF37]/60">BLUE RANK</span>
      </div>
    </div>
  );
};
