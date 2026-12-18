import React, { useState } from 'react';
import { Heart, Plus, Upload, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MediaCategory,
  MediaItem,
  MediaStatus,
  STATUS_LABELS,
  STATUS_ORDER,
} from '../../types/media';
import { fileToCompressedDataUrl, generateId } from '../../utils/storage';
import { PosterImage } from '../common/PosterImage';

interface AddMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newItem: MediaItem) => { ok: boolean; duplicateItem?: MediaItem; message?: string };
  onOpenExisting: (item: MediaItem) => void;
}

export const AddMediaModal: React.FC<AddMediaModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  onOpenExisting,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MediaCategory>('peliculas');
  const [genre, setGenre] = useState('');
  const [creator, setCreator] = useState('');
  const [year, setYear] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [seasonsWatched, setSeasonsWatched] = useState(0);
  const [episodesWatched, setEpisodesWatched] = useState(0);
  const [status, setStatus] = useState<MediaStatus>('terminado');
  const [rating, setRating] = useState<number | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [review, setReview] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateItem, setDuplicateItem] = useState<MediaItem | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setTitle('');
    setCategory('peliculas');
    setGenre('');
    setCreator('');
    setYear('');
    setCoverUrl('');
    setDescription('');
    setSeasonsWatched(0);
    setEpisodesWatched(0);
    setStatus('terminado');
    setRating(null);
    setStartDate('');
    setEndDate('');
    setReview('');
    setIsFavorite(false);
    setErrorMsg('');
    setDuplicateItem(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file, 720);
      setCoverUrl(dataUrl);
      setErrorMsg('');
    } catch {
      setErrorMsg('No se pudo cargar la imagen seleccionada.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setDuplicateItem(null);

    if (!title.trim()) {
      setErrorMsg('Introduce el nombre del título.');
      return;
    }

    const now = new Date().toISOString();
    const parsedYear = year.trim() ? Number(year.trim()) : undefined;
    const isEpisodic = category === 'series' || category === 'anime';
    const newItem: MediaItem = {
      id: generateId('custom'),
      title: title.trim(),
      category,
      genre: genre.trim() || undefined,
      coverUrl: coverUrl.trim(),
      description: description.trim(),
      creator: creator.trim() || undefined,
      year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined,
      seasonsWatched: isEpisodic ? seasonsWatched : undefined,
      episodesWatched: isEpisodic ? episodesWatched : undefined,
      rating,
      review: review.trim(),
      status,
      startDate,
      endDate,
      isFavorite,
      inCollection: true,
      isCustom: true,
      createdAt: now,
      updatedAt: now,
    };

    const res = onAdd(newItem);
    if (!res.ok) {
      setErrorMsg(
        res.message || 'Este título ya existe en esa categoría. Se ha evitado el duplicado.'
      );
      if (res.duplicateItem) setDuplicateItem(res.duplicateItem);
      return;
    }

    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-media-title"
      onClick={handleClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-slate-400/20 bg-[#081226] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-400/15 bg-[#081226]/95 px-5 py-4 backdrop-blur-md sm:px-6">
          <h2 id="add-media-title" className="font-display text-xl font-bold text-white">
            Registrar nuevo título
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar formulario"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
          {errorMsg && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-400/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-100"
            >
              <span>{errorMsg}</span>
              {duplicateItem && (
                <button
                  type="button"
                  onClick={() => {
                    const target = duplicateItem;
                    handleClose();
                    onOpenExisting(target);
                  }}
                  className="rounded-md bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
                >
                  Abrir ficha existente
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[170px_1fr]">
            {/* Live poster preview */}
            <div className="space-y-2.5">
              <div className="mx-auto aspect-[3/4] w-40 overflow-hidden rounded-xl border border-slate-400/20 bg-[#0B172E] sm:w-full">
                <PosterImage
                  src={coverUrl}
                  title={title || 'Nuevo título'}
                  category={category}
                  year={year ? Number(year) : undefined}
                />
              </div>
              <label className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#D4AF37]/40 bg-[#0B172E] px-3 py-2 text-xs font-medium text-[#F3D574] transition-colors hover:border-[#D4AF37]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Subir portada</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
              </label>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-medium text-slate-300">
                Nombre del título *
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Dune: Parte Dos, Vinland Saga..."
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block text-xs font-medium text-slate-300">
                  Categoría
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MediaCategory)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {CATEGORY_ORDER.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </label>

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
                  Año
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2024"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Creador / Director / Estudio
                  <input
                    type="text"
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    placeholder="Opcional"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  URL de portada (opcional)
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Género (opcional)
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="Ej. Drama · Ciencia ficción"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
                {(category === 'series' || category === 'anime') && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs font-medium text-slate-300">
                      Temp. vistas
                      <input
                        type="number"
                        min={0}
                        value={seasonsWatched}
                        onChange={(e) => setSeasonsWatched(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-300">
                      Ep. vistos
                      <input
                        type="number"
                        min={0}
                        value={episodesWatched}
                        onChange={(e) => setEpisodesWatched(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </label>
                  </div>
                )}
              </div>

              <label className="block text-xs font-medium text-slate-300">
                Descripción / Sinopsis
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Breve sinopsis de la obra..."
                  className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Score 1-10 */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Puntuación (1 al 10)</span>
              <span className="font-mono-num font-semibold text-[#F3D574]">
                {rating !== null ? `${rating}/10` : 'Sin puntuar'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-11">
              <button
                type="button"
                onClick={() => setRating(null)}
                className={`min-h-[40px] rounded-lg border text-xs font-medium transition-colors ${
                  rating === null
                    ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F3D574]'
                    : 'border-slate-400/20 bg-[#0B172E] text-slate-400 hover:text-white'
                }`}
              >
                N/A
              </button>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`min-h-[40px] rounded-lg border font-mono-num text-sm font-semibold transition-colors ${
                    rating === num
                      ? 'border-[#D4AF37] bg-[#D4AF37] text-[#060E1E]'
                      : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:border-[#D4AF37]/50'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Dates & favorite */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-300">
              Fecha de inicio
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium text-slate-300">
              Fecha de finalización
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3 py-2 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setIsFavorite((prev) => !prev)}
                className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  isFavorite
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D574]'
                    : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:text-white'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Favorito' : 'Marcar favorito'}</span>
              </button>
            </div>
          </div>

          <label className="block text-xs font-medium text-slate-300">
            Reseña personal
            <textarea
              rows={3}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Tu opinión personal sobre la obra..."
              className="mt-1.5 w-full rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] rounded-lg border border-slate-400/20 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2 text-sm font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Guardar en colección</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
