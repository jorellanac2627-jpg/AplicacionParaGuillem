import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Check,
  Heart,
  Pencil,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MediaCategory,
  MediaItem,
  MediaStatus,
  STATUS_LABELS,
  STATUS_ORDER,
} from '../../types/media';
import { fileToCompressedDataUrl, formatShortDate } from '../../utils/storage';
import { PosterImage } from '../common/PosterImage';

interface MediaDetailModalProps {
  item: MediaItem | null;
  onClose: () => void;
  onSave: (updated: MediaItem) => { ok: boolean; message?: string };
  onDelete: (id: string) => void;
}

export const MediaDetailModal: React.FC<MediaDetailModalProps> = ({
  item,
  onClose,
  onSave,
  onDelete,
}) => {
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MediaCategory>('peliculas');
  const [genre, setGenre] = useState('');
  const [creator, setCreator] = useState('');
  const [year, setYear] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [seasonsWatched, setSeasonsWatched] = useState<number>(0);
  const [episodesWatched, setEpisodesWatched] = useState<number>(0);
  const [totalSeasons, setTotalSeasons] = useState<string>('');
  const [totalEpisodes, setTotalEpisodes] = useState<string>('');
  const [rating, setRating] = useState<number | null>(null);
  const [review, setReview] = useState('');
  const [status, setStatus] = useState<MediaStatus>('pendiente');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [inCollection, setInCollection] = useState(false);

  useEffect(() => {
    if (!item) return;
    setIsEditingInfo(false);
    setConfirmDelete(false);
    setErrorMsg('');
    setTitle(item.title);
    setCategory(item.category);
    setGenre(item.genre || '');
    setCreator(item.creator || '');
    setYear(item.year ? String(item.year) : '');
    setCoverUrl(item.coverUrl);
    setDescription(item.description);
    setSeasonsWatched(item.seasonsWatched ?? 0);
    setEpisodesWatched(item.episodesWatched ?? 0);
    setTotalSeasons(item.totalSeasons ? String(item.totalSeasons) : '');
    setTotalEpisodes(item.totalEpisodes ? String(item.totalEpisodes) : '');
    setRating(item.rating);
    setReview(item.review);
    setStatus(item.status);
    setStartDate(item.startDate);
    setEndDate(item.endDate);
    setIsFavorite(item.isFavorite);
    setInCollection(item.inCollection);
  }, [item]);

  if (!item) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file, 720);
      setCoverUrl(dataUrl);
      setErrorMsg('');
    } catch {
      setErrorMsg('No se pudo procesar la imagen seleccionada.');
    }
  };

  const handleSubmit = (e: React.FormEvent, forceCollection = inCollection) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('El título no puede estar vacío.');
      return;
    }

    const parsedYear = year.trim() ? Number(year.trim()) : undefined;
    const parsedTotalSeasons = totalSeasons.trim() ? Number(totalSeasons.trim()) : undefined;
    const parsedTotalEpisodes = totalEpisodes.trim() ? Number(totalEpisodes.trim()) : undefined;
    const isEpisodic = category === 'series' || category === 'anime';

    const updated: MediaItem = {
      ...item,
      title: title.trim(),
      category,
      genre: genre.trim() || undefined,
      creator: creator.trim() || undefined,
      year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined,
      totalSeasons:
        isEpisodic && parsedTotalSeasons && !Number.isNaN(parsedTotalSeasons)
          ? parsedTotalSeasons
          : item.totalSeasons,
      totalEpisodes:
        isEpisodic && parsedTotalEpisodes && !Number.isNaN(parsedTotalEpisodes)
          ? parsedTotalEpisodes
          : item.totalEpisodes,
      seasonsWatched: isEpisodic ? Math.max(0, seasonsWatched) : item.seasonsWatched,
      episodesWatched: isEpisodic ? Math.max(0, episodesWatched) : item.episodesWatched,
      coverUrl: coverUrl.trim(),
      description: description.trim(),
      rating,
      review: review.trim(),
      status,
      startDate,
      endDate,
      isFavorite,
      inCollection: forceCollection,
      updatedAt: new Date().toISOString(),
    };

    const res = onSave(updated);
    if (!res.ok) {
      setErrorMsg(res.message || 'Ya existe un registro con ese título en la misma categoría.');
      return;
    }
    onClose();
  };

  const handleRemoveFromCollection = () => {
    const updated: MediaItem = {
      ...item,
      inCollection: false,
      isFavorite: false,
      updatedAt: new Date().toISOString(),
    };
    onSave(updated);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ficha-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-slate-400/20 bg-[#081226] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-400/15 bg-[#081226]/95 px-5 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-[#F3D574]">{CATEGORY_LABELS[category]}</span>
            <span aria-hidden="true">·</span>
            <span>{inCollection ? 'En mi colección' : 'Catálogo'}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditingInfo((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditingInfo ? 'Ver ficha' : 'Editar ficha'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={(e) => handleSubmit(e, true)} className="p-5 sm:p-7">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr] md:gap-8">
            {/* Poster column */}
            <div className="flex flex-col gap-3">
              <div className="mx-auto aspect-[3/4] w-48 overflow-hidden rounded-xl border border-slate-400/20 bg-[#0B172E] shadow-lg md:w-full">
                <PosterImage
                  src={coverUrl}
                  title={title || item.title}
                  category={category}
                  year={year ? Number(year) : undefined}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsFavorite((prev) => !prev)}
                className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  isFavorite
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D574]'
                    : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:border-[#D4AF37]/40 hover:text-white'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'En favoritos' : 'Marcar como favorito'}</span>
              </button>

              {isEditingInfo && (
                <div className="space-y-2 rounded-xl border border-slate-400/15 bg-[#0B172E] p-3">
                  <label className="block text-xs font-medium text-slate-300">
                    URL de portada
                    <input
                      type="url"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </label>
                  <label className="flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4AF37]/40 bg-[#060E1E]/60 px-3 py-2 text-xs font-medium text-[#F3D574] transition-colors hover:bg-[#060E1E]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Subir imagen local</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Details & personal log column */}
            <div className="flex flex-col gap-5">
              {isEditingInfo ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Nombre del título
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="block text-xs font-medium text-slate-300">
                      Categoría
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as MediaCategory)}
                        className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      >
                        {CATEGORY_ORDER.map((cat) => (
                          <option key={cat} value={cat}>
                            {CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs font-medium text-slate-300">
                      Autor / Estudio / Director
                      <input
                        type="text"
                        value={creator}
                        onChange={(e) => setCreator(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-300">
                      Año
                      <input
                        type="number"
                        min={1900}
                        max={2100}
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2.5 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-medium text-slate-300">
                      Género
                      <input
                        type="text"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        placeholder="Ej. Drama · Crimen"
                        className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                    {(category === 'series' || category === 'anime') && (
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block text-xs font-medium text-slate-300">
                          Temp. totales
                          <input
                            type="number"
                            min={1}
                            value={totalSeasons}
                            onChange={(e) => setTotalSeasons(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2.5 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                          />
                        </label>
                        <label className="block text-xs font-medium text-slate-300">
                          Ep. totales
                          <input
                            type="number"
                            min={1}
                            value={totalEpisodes}
                            onChange={(e) => setTotalEpisodes(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2.5 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  <label className="block text-xs font-medium text-slate-300">
                    Descripción
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2.5 text-sm leading-relaxed text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <h2
                    id="ficha-title"
                    className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl"
                  >
                    {title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-[#F3D574]">{CATEGORY_LABELS[category]}</span>
                    {genre && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-200">{genre}</span>
                      </>
                    )}
                    {creator && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{creator}</span>
                      </>
                    )}
                    {year && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{year}</span>
                      </>
                    )}
                    {endDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          Finalizado el {formatShortDate(endDate)}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
                    {description || 'Sin descripción registrada.'}
                  </p>
                </div>
              )}

              <hr className="border-slate-400/15" />

              {/* Puntuación del 1 al 10 */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-slate-300">
                    Puntuación personal (1 al 10)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-sm font-semibold text-[#F3D574]">
                      {rating !== null ? `${rating}/10` : 'Sin puntuar'}
                    </span>
                    {rating !== null && (
                      <button
                        type="button"
                        onClick={() => setRating(null)}
                        className="text-xs text-slate-400 underline hover:text-slate-200"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const active = rating === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        aria-label={`Puntuar con ${num} sobre 10`}
                        aria-pressed={active}
                        className={`flex min-h-[42px] items-center justify-center gap-1 rounded-lg border font-mono-num text-sm font-semibold transition-colors ${
                          active
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#060E1E]'
                            : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:border-[#D4AF37]/50 hover:text-white'
                        }`}
                      >
                        <span>{num}</span>
                        {active && <Star className="h-3 w-3 fill-[#060E1E]" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estado & Fechas */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block text-xs font-medium text-slate-300">
                  Estado
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MediaStatus)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {STATUS_ORDER.map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-medium text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Fecha de inicio
                  </span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-medium text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    Fecha de finalización
                  </span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>

              {/* Progreso de temporadas y episodios */}
              {(category === 'series' || category === 'anime') && (
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-400/15 bg-[#0B172E] p-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">Temporadas vistas</span>
                      {totalSeasons && (
                        <span className="font-mono-num text-slate-400">
                          de {totalSeasons}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSeasonsWatched((v) => Math.max(0, v - 1))}
                        aria-label="Restar una temporada"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] font-mono-num text-sm font-semibold text-slate-200 hover:border-[#D4AF37]/50"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={totalSeasons ? Number(totalSeasons) : undefined}
                        value={seasonsWatched}
                        onChange={(e) => setSeasonsWatched(Math.max(0, Number(e.target.value) || 0))}
                        aria-label="Temporadas vistas"
                        className="h-10 w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-center font-mono-num text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSeasonsWatched((v) =>
                            totalSeasons ? Math.min(Number(totalSeasons), v + 1) : v + 1
                          )
                        }
                        aria-label="Sumar una temporada"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] font-mono-num text-sm font-semibold text-[#F3D574] hover:border-[#D4AF37]/50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">Episodios vistos</span>
                      {totalEpisodes && (
                        <span className="font-mono-num text-slate-400">
                          de {totalEpisodes}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEpisodesWatched((v) => Math.max(0, v - 1))}
                        aria-label="Restar un episodio"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] font-mono-num text-sm font-semibold text-slate-200 hover:border-[#D4AF37]/50"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={totalEpisodes ? Number(totalEpisodes) : undefined}
                        value={episodesWatched}
                        onChange={(e) => setEpisodesWatched(Math.max(0, Number(e.target.value) || 0))}
                        aria-label="Episodios vistos"
                        className="h-10 w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-center font-mono-num text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEpisodesWatched((v) =>
                            totalEpisodes ? Math.min(Number(totalEpisodes), v + 1) : v + 1
                          )
                        }
                        aria-label="Sumar un episodio"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] font-mono-num text-sm font-semibold text-[#F3D574] hover:border-[#D4AF37]/50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Reseña personal */}
              <label className="block text-xs font-medium text-slate-300">
                Reseña personal
                <textarea
                  rows={4}
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Escribe tus impresiones, momentos memorables o valoración crítica..."
                  className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  {inCollection && (
                    <button
                      type="button"
                      onClick={handleRemoveFromCollection}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-400/20 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-amber-400/40 hover:text-amber-200"
                    >
                      Quitar de mi colección
                    </button>
                  )}

                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-red-400/20 px-3.5 py-2 text-xs font-medium text-red-300 transition-colors hover:border-red-400/50 hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Eliminar título</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item.id);
                          onClose();
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500"
                      >
                        Confirmar borrado
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[42px] px-2 text-xs text-slate-400 hover:text-white"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] rounded-lg border border-slate-400/20 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2 text-sm font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574]"
                  >
                    {inCollection ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Guardar cambios</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                        <span>Guardar en mi colección</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
