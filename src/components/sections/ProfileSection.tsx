import React, { useState } from 'react';
import {
  Check,
  Download,
  Pencil,
  RotateCcw,
  Star,
  Upload,
} from 'lucide-react';
import { DEFAULT_AVATAR } from '../../data/seedData';
import {
  AppState,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MediaItem,
  UserProfile,
} from '../../types/media';
import { fileToCompressedDataUrl } from '../../utils/storage';
import { MediaCard } from '../common/MediaCard';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface ProfileSectionProps {
  profile: UserProfile;
  items: MediaItem[];
  appState: AppState;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenItem: (item: MediaItem) => void;
  onToggleFavorite: (id: string) => void;
  onImportState: (state: AppState) => void;
  onResetSeed: () => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  profile,
  items,
  appState,
  onUpdateProfile,
  onOpenItem,
  onToggleFavorite,
  onImportState,
  onResetSeed,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState('');

  const collectionItems = items.filter((i) => i.inCollection);
  const completedCount = collectionItems.filter((i) => i.status === 'terminado').length;
  const ratedItems = collectionItems.filter((i) => i.rating !== null);
  const avgScore =
    ratedItems.length > 0
      ? (ratedItems.reduce((acc, cur) => acc + (cur.rating || 0), 0) / ratedItems.length).toFixed(2)
      : '—';

  const favoriteRanking = collectionItems
    .filter((i) => i.isFavorite)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const categoryStats = CATEGORY_ORDER.map((cat) => {
    const catItems = collectionItems.filter((i) => i.category === cat);
    const catFinished = catItems.filter((i) => i.status === 'terminado').length;
    const catRated = catItems.filter((i) => i.rating !== null);
    const catAvg =
      catRated.length > 0
        ? (catRated.reduce((s, x) => s + (x.rating || 0), 0) / catRated.length).toFixed(1)
        : '—';
    return {
      category: cat,
      label: CATEGORY_LABELS[cat],
      total: catItems.length,
      finished: catFinished,
      avg: catAvg,
    };
  });

  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.total));

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file, 400);
      setAvatarUrl(dataUrl);
    } catch {
      setFeedback('No se pudo cargar la imagen de perfil.');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || 'Usuario BLUE RANK',
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim() || DEFAULT_AVATAR,
    });
    setIsEditing(false);
    setFeedback('Perfil actualizado.');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blue-rank-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Copia de seguridad descargada.');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppState;
      if (!Array.isArray(parsed.items) || !parsed.profile) {
        setFeedback('El archivo no tiene un formato válido de BLUE RANK.');
        return;
      }
      onImportState(parsed);
      setName(parsed.profile.name);
      setBio(parsed.profile.bio);
      setAvatarUrl(parsed.profile.avatarUrl);
      setFeedback('Datos importados correctamente.');
    } catch {
      setFeedback('No se pudo leer el archivo JSON.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Cabecera de Perfil */}
      <section className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#060E1E]">
              <img
                src={avatarUrl || DEFAULT_AVATAR}
                alt={`Foto de perfil de ${profile.name}`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                }}
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {profile.name}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
                {profile.bio || 'Sin biografía personal.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-400/25 bg-[#060E1E] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEditing ? 'Cancelar edición' : 'Editar perfil'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4 métricas reales */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-400/15 pt-5 sm:grid-cols-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div>
              <p className="text-xs text-slate-400">Total registrados</p>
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
              <p className="text-xs text-slate-400">Puntuación media</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F3D574]">
                {avgScore}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Favoritos</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F3D574]">
                {favoriteRanking.length}
              </p>
            </div>
          </div>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-400/15 pt-6 sm:grid-cols-2"
          >
            <label className="block text-xs font-medium text-slate-300">
              Nombre de usuario
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Imagen de perfil (URL o archivo)
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#F3D574] hover:underline">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Subir foto desde tu dispositivo</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
              </label>
            </div>

            <label className="block text-xs font-medium text-slate-300 sm:col-span-2">
              Descripción personal
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Guardar perfil</span>
              </button>
            </div>
          </form>
        )}

        {feedback && (
          <p className="mt-4 text-xs font-medium text-[#F3D574]" role="status">
            {feedback}
          </p>
        )}
      </section>

      {/* Estadísticas por categoría */}
      <section aria-labelledby="profile-stats-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-6 lg:col-span-2">
          <h2 id="profile-stats-heading" className="font-display text-xl font-semibold text-white">
            Estadísticas por categoría
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Calculadas directamente a partir de tu colección guardada.
          </p>

          <div className="mt-5 space-y-4">
            {categoryStats.map((stat) => {
              const pct = Math.round((stat.total / maxCategoryCount) * 100);
              return (
                <div key={stat.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{stat.label}</span>
                    <div className="flex items-center gap-3 font-mono-num text-slate-400">
                      <span>{stat.total} reg.</span>
                      <span aria-hidden="true">·</span>
                      <span>{stat.finished} term.</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#F3D574]">
                        <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                        {stat.avg}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#060E1E]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9A7616] to-[#F3D574] transition-all duration-300"
                      style={{ width: `${stat.total > 0 ? Math.max(8, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instalación PWA y copia local */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-400/15 bg-[#0B172E] p-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Aplicación e información local
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Todos tus datos permanecen guardados en tu navegador mediante localStorage y funcionan sin conexión.
            </p>
            <div className="mt-4">
              <PWAInstallButton variant="card" />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-400/15 pt-4">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-400/20 bg-[#060E1E] px-4 py-2 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar respaldo (JSON)</span>
            </button>

            <label className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-400/20 bg-[#060E1E] px-4 py-2 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#F3D574]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Importar respaldo (JSON)</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportBackup}
                className="sr-only"
              />
            </label>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-red-400/20 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-950/30"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restaurar ejemplos iniciales</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSeed();
                    setConfirmReset(false);
                    setFeedback('Datos iniciales restaurados.');
                  }}
                  className="min-h-[40px] flex-1 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500"
                >
                  Confirmar restauración
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] px-3 text-xs text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ranking de Favoritos */}
      <section aria-labelledby="profile-favorites-heading">
        <div className="mb-4 flex items-center justify-between border-b border-slate-400/15 pb-3">
          <h2 id="profile-favorites-heading" className="font-display text-xl font-semibold text-white">
            Ranking de favoritos
          </h2>
          <span className="font-mono-num text-xs text-slate-400">
            {favoriteRanking.length} favoritos
          </span>
        </div>

        {favoriteRanking.length === 0 ? (
          <p className="rounded-xl border border-slate-400/15 bg-[#0B172E] p-6 text-sm text-slate-400">
            Aún no tienes títulos marcados como favoritos.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {favoriteRanking.map((item, idx) => (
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
