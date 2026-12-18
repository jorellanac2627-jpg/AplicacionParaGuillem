import React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { AppTab, MediaItem, UserProfile } from '../../types/media';
import { MediaCard } from '../common/MediaCard';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface HomeSectionProps {
  profile: UserProfile;
  items: MediaItem[];
  onOpenItem: (item: MediaItem) => void;
  onToggleFavorite: (id: string) => void;
  onNavigate: (tab: AppTab) => void;
  onOpenAddModal: () => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  profile,
  items,
  onOpenItem,
  onToggleFavorite,
  onNavigate,
  onOpenAddModal,
}) => {
  const collectionItems = items.filter((item) => item.inCollection);
  const completedCount = collectionItems.filter((item) => item.status === 'terminado').length;
  const ratedItems = collectionItems.filter((item) => item.rating !== null);
  const averageRating =
    ratedItems.length > 0
      ? (ratedItems.reduce((acc, cur) => acc + (cur.rating || 0), 0) / ratedItems.length).toFixed(1)
      : '—';

  const latestItems = [...collectionItems]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const favoriteItems = collectionItems
    .filter((item) => item.isFavorite)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 5);

  const topRatedItems = [...ratedItems]
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 5);

  return (
    <div className="space-y-10">
      {/* Hero / Bienvenida */}
      <section className="rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#0D1C3A] via-[#09152B] to-[#060E1E] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#D4AF37]">
              Tu diario personal de entretenimiento
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
              Bienvenido de nuevo, {profile.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Lleva el control de tus series, películas, anime, mangas, manhwas y videojuegos.
              Valora cada obra, guarda tus reseñas y organiza tus rankings Top 10 directamente en tu dispositivo.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Registrar título</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explorar')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-400/25 bg-[#060E1E]/50 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-[#D4AF37]/50 hover:text-white"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <PWAInstallButton />
            </div>
          </div>

          {/* Estadísticas personales (100% reales desde localStorage) */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-400/15 pt-5 sm:grid-cols-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <p className="text-xs text-slate-400">Registrados</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-white">
                {collectionItems.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Terminados</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-white">
                {completedCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Favoritos</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F3D574]">
                {collectionItems.filter((i) => i.isFavorite).length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Nota media</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F3D574]">
                {averageRating}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Últimos títulos añadidos */}
      <section aria-labelledby="home-latest-heading">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-400/15 pb-3">
          <h2 id="home-latest-heading" className="font-display text-xl font-semibold text-white sm:text-2xl">
            Últimos títulos añadidos
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('coleccion')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#D4AF37] hover:text-[#F3D574] whitespace-nowrap"
          >
            <span>Ver colección</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {latestItems.length === 0 ? (
          <div className="rounded-xl border border-slate-400/15 bg-[#0B172E] p-8 text-center">
            <p className="text-sm text-slate-300">
              Aún no has guardado títulos en tu colección personal.
            </p>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#060E1E]"
            >
              Añadir primer título
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {latestItems.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                onOpen={onOpenItem}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Favoritos */}
      <section aria-labelledby="home-favorites-heading">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-400/15 pb-3">
          <h2 id="home-favorites-heading" className="font-display text-xl font-semibold text-white sm:text-2xl">
            Tus favoritos
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#D4AF37] hover:text-[#F3D574] whitespace-nowrap"
          >
            <span>Ver ranking completo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {favoriteItems.length === 0 ? (
          <p className="rounded-xl border border-slate-400/15 bg-[#0B172E] p-6 text-sm text-slate-400">
            Marca cualquier título con el icono de corazón para destacarlo aquí.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {favoriteItems.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                onOpen={onOpenItem}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Mejores puntuaciones */}
      <section aria-labelledby="home-toprated-heading">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-400/15 pb-3">
          <h2 id="home-toprated-heading" className="font-display text-xl font-semibold text-white sm:text-2xl">
            Mejores puntuaciones
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('rankings')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#D4AF37] hover:text-[#F3D574] whitespace-nowrap"
          >
            <span>Ir a Rankings Top 10</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {topRatedItems.length === 0 ? (
          <p className="rounded-xl border border-slate-400/15 bg-[#0B172E] p-6 text-sm text-slate-400">
            Puntúa tus títulos del 1 al 10 para generar automáticamente tu podio personal.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {topRatedItems.map((item, idx) => (
              <MediaCard
                key={item.id}
                item={item}
                rankIndex={idx + 1}
                onOpen={onOpenItem}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
