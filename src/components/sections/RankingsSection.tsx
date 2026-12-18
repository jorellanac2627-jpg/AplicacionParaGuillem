import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Crown,
  Plus,
  Star,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  CharacterRankItem,
  CustomRankingEntry,
  CustomRankingList,
  MediaCategory,
  MediaItem,
} from '../../types/media';
import { generateId } from '../../utils/storage';
import { PosterImage } from '../common/PosterImage';

interface RankingsSectionProps {
  items: MediaItem[];
  characters: CharacterRankItem[];
  customRankings: CustomRankingList[];
  onOpenItem: (item: MediaItem) => void;
  onSaveCharacters: (next: CharacterRankItem[]) => void;
  onSaveCustomRankings: (next: CustomRankingList[]) => void;
}

type RankingTab = 'categorias' | 'personajes' | 'personalizados';

export const RankingsSection: React.FC<RankingsSectionProps> = ({
  items,
  characters,
  customRankings,
  onOpenItem,
  onSaveCharacters,
  onSaveCustomRankings,
}) => {
  const [activeTab, setActiveTab] = useState<RankingTab>('categorias');
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory>('series');

  // Character form state
  const [charName, setCharName] = useState('');
  const [charSource, setCharSource] = useState('');
  const [charCategory, setCharCategory] = useState('Serie');
  const [charRating, setCharRating] = useState(9);
  const [charNote, setCharNote] = useState('');
  const [showCharForm, setShowCharForm] = useState(false);

  // Custom ranking state
  const [selectedCustomId, setSelectedCustomId] = useState<string>(
    customRankings[0]?.id || ''
  );
  const [showNewListForm, setShowNewListForm] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListDesc, setNewListDesc] = useState('');

  // Add entry to custom ranking
  const [entryMode, setEntryMode] = useState<'collection' | 'custom'>('collection');
  const [selectedMediaId, setSelectedMediaId] = useState('');
  const [customEntryTitle, setCustomEntryTitle] = useState('');
  const [customEntrySubtitle, setCustomEntrySubtitle] = useState('');
  const [customEntryRating, setCustomEntryRating] = useState(9);
  const [customEntryNote, setCustomEntryNote] = useState('');

  const [categorySearch, setCategorySearch] = useState('');

  const topByCategory = useMemo(() => {
    return items
      .filter((i) => i.category === selectedCategory && i.rating !== null)
      .sort((a, b) => {
        const diff = (b.rating ?? 0) - (a.rating ?? 0);
        if (diff !== 0) return diff;
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        return a.title.localeCompare(b.title, 'es');
      })
      .slice(0, 10);
  }, [items, selectedCategory]);

  const unratedInCategory = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    return items
      .filter((i) => i.category === selectedCategory && i.rating === null)
      .filter((i) =>
        q ? `${i.title} ${i.genre || ''} ${i.year || ''}`.toLowerCase().includes(q) : true
      );
  }, [items, selectedCategory, categorySearch]);

  const activeCustomRanking = useMemo(() => {
    return (
      customRankings.find((r) => r.id === selectedCustomId) || customRankings[0] || null
    );
  }, [customRankings, selectedCustomId]);

  const selectableLibraryItems = useMemo(
    () =>
      [...items].sort((a, b) => {
        if (a.inCollection !== b.inCollection) return a.inCollection ? -1 : 1;
        return a.title.localeCompare(b.title, 'es');
      }),
    [items]
  );

  // Character handlers
  const handleAddCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!charName.trim() || !charSource.trim()) return;
    if (characters.length >= 10) return;
    const next: CharacterRankItem = {
      id: generateId('char'),
      name: charName.trim(),
      sourceTitle: charSource.trim(),
      categoryLabel: charCategory.trim() || 'Obra',
      rating: charRating,
      note: charNote.trim(),
    };
    onSaveCharacters([...characters, next]);
    setCharName('');
    setCharSource('');
    setCharNote('');
    setCharRating(9);
    setShowCharForm(false);
  };

  const moveCharacter = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= characters.length) return;
    const copy = [...characters];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onSaveCharacters(copy);
  };

  const sortCharactersByRating = () => {
    const sorted = [...characters].sort((a, b) => b.rating - a.rating);
    onSaveCharacters(sorted);
  };

  const deleteCharacter = (id: string) => {
    onSaveCharacters(characters.filter((c) => c.id !== id));
  };

  // Custom ranking handlers
  const handleCreateCustomList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    const created: CustomRankingList = {
      id: generateId('rank'),
      title: newListTitle.trim(),
      description: newListDesc.trim(),
      entries: [],
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...customRankings];
    onSaveCustomRankings(next);
    setSelectedCustomId(created.id);
    setNewListTitle('');
    setNewListDesc('');
    setShowNewListForm(false);
  };

  const handleDeleteCustomList = (id: string) => {
    const next = customRankings.filter((r) => r.id !== id);
    onSaveCustomRankings(next);
    setSelectedCustomId(next[0]?.id || '');
  };

  const handleAddEntryToCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomRanking) return;
    if (activeCustomRanking.entries.length >= 10) return;

    let newEntry: CustomRankingEntry | null = null;
    if (entryMode === 'collection') {
      const media = items.find((i) => i.id === selectedMediaId);
      if (!media) return;
      if (activeCustomRanking.entries.some((entry) => entry.mediaId === media.id)) return;
      newEntry = {
        id: generateId('cre'),
        mediaId: media.id,
        title: media.title,
        subtitle: CATEGORY_LABELS[media.category],
        rating: media.rating ?? customEntryRating,
        coverUrl: media.coverUrl,
        note: customEntryNote.trim() || undefined,
      };
    } else {
      if (!customEntryTitle.trim()) return;
      newEntry = {
        id: generateId('cre'),
        title: customEntryTitle.trim(),
        subtitle: customEntrySubtitle.trim() || 'Personalizado',
        rating: customEntryRating,
        note: customEntryNote.trim() || undefined,
      };
    }

    if (!newEntry) return;
    const updated = customRankings.map((list) =>
      list.id === activeCustomRanking.id
        ? { ...list, entries: [...list.entries, newEntry!] }
        : list
    );
    onSaveCustomRankings(updated);
    setSelectedMediaId('');
    setCustomEntryTitle('');
    setCustomEntrySubtitle('');
    setCustomEntryNote('');
  };

  const moveCustomEntry = (index: number, direction: -1 | 1) => {
    if (!activeCustomRanking) return;
    const target = index + direction;
    if (target < 0 || target >= activeCustomRanking.entries.length) return;
    const copy = [...activeCustomRanking.entries];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onSaveCustomRankings(
      customRankings.map((l) => (l.id === activeCustomRanking.id ? { ...l, entries: copy } : l))
    );
  };

  const sortCustomByRating = () => {
    if (!activeCustomRanking) return;
    const sorted = [...activeCustomRanking.entries].sort((a, b) => b.rating - a.rating);
    onSaveCustomRankings(
      customRankings.map((l) => (l.id === activeCustomRanking.id ? { ...l, entries: sorted } : l))
    );
  };

  const removeCustomEntry = (entryId: string) => {
    if (!activeCustomRanking) return;
    onSaveCustomRankings(
      customRankings.map((l) =>
        l.id === activeCustomRanking.id
          ? { ...l, entries: l.entries.filter((e) => e.id !== entryId) }
          : l
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-400/15 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Rankings Top 10
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Clasificaciones ordenadas según tu puntuación personal del 1 al 10 y listas a medida.
          </p>
        </div>

        {/* Mode selector */}
        <div
          role="tablist"
          aria-label="Secciones de rankings"
          className="inline-flex rounded-xl border border-slate-400/15 bg-[#0B172E] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'categorias'}
            onClick={() => setActiveTab('categorias')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'categorias'
                ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Top 10 por categoría
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'personajes'}
            onClick={() => setActiveTab('personajes')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'personajes'
                ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Top 10 personajes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'personalizados'}
            onClick={() => setActiveTab('personalizados')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'personalizados'
                ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Personalizados
          </button>
        </div>
      </div>

      {/* TAB 1: TOP 10 POR CATEGORÍA */}
      {activeTab === 'categorias' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-400/15 bg-[#0B172E] p-1.5">
            {CATEGORY_ORDER.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D4AF37] text-[#060E1E] font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  Top 10 {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          {topByCategory.length === 0 ? (
            <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-8 text-center">
              <Crown className="mx-auto h-8 w-8 text-[#D4AF37]/60" aria-hidden="true" />
              <p className="mt-3 text-sm text-slate-300">
                Aún no tienes títulos puntuados en {CATEGORY_LABELS[selectedCategory]}.
                Selecciona cualquier título abajo para abrir su ficha y puntuarlo del 1 al 10.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-slate-400/15 overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0B172E]">
              {topByCategory.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-[#10203F]/50 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono-num text-sm font-bold ${
                        idx === 0
                          ? 'bg-[#D4AF37] text-[#060E1E]'
                          : idx === 1
                          ? 'bg-slate-300 text-[#060E1E]'
                          : idx === 2
                          ? 'bg-amber-700/80 text-white'
                          : 'border border-slate-400/20 bg-[#060E1E] text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenItem(item)}
                      className="aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-md border border-slate-400/20 bg-[#060E1E]"
                    >
                      <PosterImage
                        src={item.coverUrl}
                        title={item.title}
                        category={item.category}
                        year={item.year}
                      />
                    </button>

                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenItem(item)}
                        className="font-display truncate text-left text-base font-semibold text-white hover:text-[#F3D574] sm:text-lg"
                      >
                        {item.title}
                      </button>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {item.genre ? `${item.genre} · ` : ''}
                        {item.review || item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 font-mono-num text-base font-bold text-[#F3D574]">
                    <Star className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                    <span>{item.rating}/10</span>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {/* Available unrated titles in this category to score */}
          <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Puntuar títulos de {CATEGORY_LABELS[selectedCategory]}
                </h3>
                <p className="text-xs text-slate-400">
                  Ningún título recibe nota automática. Elige cualquiera para abrir su ficha y añadirlo al ranking.
                </p>
              </div>
              <input
                type="search"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder={`Buscar en ${CATEGORY_LABELS[selectedCategory]}...`}
                aria-label={`Buscar en ${CATEGORY_LABELS[selectedCategory]}`}
                className="min-h-[40px] w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none sm:w-64"
              />
            </div>

            {unratedInCategory.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                No quedan títulos sin puntuar que coincidan con tu búsqueda en esta categoría.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {unratedInCategory.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onOpenItem(u)}
                    className="flex items-center gap-3 rounded-xl border border-slate-400/15 bg-[#060E1E]/70 p-2.5 text-left transition-colors hover:border-[#D4AF37]/50 hover:bg-[#10203F]/60"
                  >
                    <div className="aspect-[3/4] w-10 shrink-0 overflow-hidden rounded-md border border-slate-400/20">
                      <PosterImage
                        src={u.coverUrl}
                        title={u.title}
                        category={u.category}
                        year={u.year}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{u.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {u.year ? `${u.year}` : CATEGORY_LABELS[u.category]}
                        {u.genre ? ` · ${u.genre.split('·')[0].trim()}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[#F3D574]">Puntuar</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TOP 10 DE PERSONAJES */}
      {activeTab === 'personajes' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-300">
              Tu Top 10 de personajes favoritos (
              <span className="font-mono-num text-[#F3D574]">{characters.length}/10</span>).
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={sortCharactersByRating}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#0B172E] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ordenar por puntuación</span>
              </button>
              {characters.length < 10 && (
                <button
                  type="button"
                  onClick={() => setShowCharForm((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Añadir personaje</span>
                </button>
              )}
            </div>
          </div>

          {showCharForm && (
            <form
              onSubmit={handleAddCharacter}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0B172E] p-5 sm:grid-cols-2 lg:grid-cols-5"
            >
              <input
                type="text"
                required
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                placeholder="Nombre del personaje *"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="text"
                required
                value={charSource}
                onChange={(e) => setCharSource(e.target.value)}
                placeholder="Obra / Universo *"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="text"
                value={charCategory}
                onChange={(e) => setCharCategory(e.target.value)}
                placeholder="Medio (Serie, Anime...)"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <select
                value={charRating}
                onChange={(e) => setCharRating(Number(e.target.value))}
                aria-label="Puntuación del personaje"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              >
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n}/10
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="min-h-[42px] flex-1 rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setShowCharForm(false)}
                  aria-label="Cancelar"
                  className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-slate-400/20 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={charNote}
                onChange={(e) => setCharNote(e.target.value)}
                placeholder="Nota o motivo por el que destaca (opcional)"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none sm:col-span-2 lg:col-span-5"
              />
            </form>
          )}

          {characters.length === 0 ? (
            <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-8 text-center">
              <UserCheck className="mx-auto h-8 w-8 text-[#D4AF37]/60" aria-hidden="true" />
              <p className="mt-3 text-sm text-slate-300">No has añadido personajes todavía.</p>
            </div>
          ) : (
            <ol className="divide-y divide-slate-400/15 overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0B172E]">
              {characters.map((char, idx) => (
                <li
                  key={char.id}
                  className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[#10203F]/50 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono-num text-sm font-bold ${
                        idx === 0
                          ? 'bg-[#D4AF37] text-[#060E1E]'
                          : 'border border-slate-400/20 bg-[#060E1E] text-[#F3D574]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-display text-base font-semibold text-white">
                        {char.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        <span className="text-[#F3D574]">{char.sourceTitle}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{char.categoryLabel}</span>
                      </p>
                      {char.note && (
                        <p className="mt-1 text-xs text-slate-300">{char.note}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span className="mr-2 inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[#F3D574]">
                      <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                      {char.rating}/10
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCharacter(idx, -1)}
                      aria-label={`Subir a ${char.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 disabled:opacity-30 hover:text-white"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === characters.length - 1}
                      onClick={() => moveCharacter(idx, 1)}
                      aria-label={`Bajar a ${char.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 disabled:opacity-30 hover:text-white"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCharacter(char.id)}
                      aria-label={`Eliminar a ${char.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-400 hover:border-red-400/40 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {/* TAB 3: RANKINGS PERSONALIZADOS */}
      {activeTab === 'personalizados' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {customRankings.map((list) => {
                const active = activeCustomRanking?.id === list.id;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => setSelectedCustomId(list.id)}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#060E1E] font-semibold'
                        : 'border-slate-400/20 bg-[#0B172E] text-slate-300 hover:text-white'
                    }`}
                  >
                    {list.title} ({list.entries.length}/10)
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowNewListForm((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#0B172E] px-3.5 py-2 text-xs font-semibold text-[#F3D574] hover:border-[#D4AF37]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Nuevo ranking personalizado</span>
            </button>
          </div>

          {showNewListForm && (
            <form
              onSubmit={handleCreateCustomList}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0B172E] p-5 sm:grid-cols-[1fr_1fr_auto]"
            >
              <input
                type="text"
                required
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                placeholder="Título del ranking (ej. Top 10 Fantasía Oscura) *"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="Descripción breve (opcional)"
                className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#D4AF37] px-5 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
              >
                Crear lista
              </button>
            </form>
          )}

          {!activeCustomRanking ? (
            <div className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-8 text-center">
              <p className="text-sm text-slate-300">
                Crea tu primer ranking personalizado para agrupar obras, sagas o momentos favoritos.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-400/15 bg-[#0B172E] p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {activeCustomRanking.title}
                  </h2>
                  {activeCustomRanking.description && (
                    <p className="mt-1 text-xs text-slate-400">
                      {activeCustomRanking.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={sortCustomByRating}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#F3D574]"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ordenar por puntuación</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomList(activeCustomRanking.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-400/25 bg-[#060E1E] px-3 py-1.5 text-xs font-medium text-red-300 hover:border-red-400/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Eliminar ranking</span>
                  </button>
                </div>
              </div>

              {/* Add item to this custom ranking */}
              {activeCustomRanking.entries.length < 10 && (
                <form
                  onSubmit={handleAddEntryToCustom}
                  className="space-y-3 rounded-2xl border border-slate-400/15 bg-[#0B172E] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-semibold text-slate-200">Añadir elemento al ranking:</span>
                    <div className="inline-flex rounded-lg border border-slate-400/20 bg-[#060E1E] p-0.5">
                      <button
                        type="button"
                        onClick={() => setEntryMode('collection')}
                        className={`rounded-md px-3 py-1 text-xs font-medium ${
                          entryMode === 'collection'
                            ? 'bg-[#D4AF37] text-[#060E1E]'
                            : 'text-slate-300'
                        }`}
                      >
                        Desde mi colección
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntryMode('custom')}
                        className={`rounded-md px-3 py-1 text-xs font-medium ${
                          entryMode === 'custom'
                            ? 'bg-[#D4AF37] text-[#060E1E]'
                            : 'text-slate-300'
                        }`}
                      >
                        Entrada libre
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    {entryMode === 'collection' ? (
                      <select
                        required
                        value={selectedMediaId}
                        onChange={(e) => setSelectedMediaId(e.target.value)}
                        aria-label="Seleccionar título de la biblioteca"
                        className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none sm:col-span-2"
                      >
                        <option value="">Selecciona un título...</option>
                        {selectableLibraryItems.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title} ({CATEGORY_LABELS[m.category]})
                            {m.rating !== null ? ` — ${m.rating}/10` : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <>
                        <input
                          type="text"
                          required
                          value={customEntryTitle}
                          onChange={(e) => setCustomEntryTitle(e.target.value)}
                          placeholder="Nombre *"
                          className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={customEntrySubtitle}
                          onChange={(e) => setCustomEntrySubtitle(e.target.value)}
                          placeholder="Categoría / Obra"
                          className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </>
                    )}

                    <select
                      value={customEntryRating}
                      onChange={(e) => setCustomEntryRating(Number(e.target.value))}
                      aria-label="Puntuación"
                      className="min-h-[42px] rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 font-mono-num text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    >
                      {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          Nota: {n}/10
                        </option>
                      ))}
                    </select>

                    <button
                      type="submit"
                      className="min-h-[42px] rounded-lg bg-[#D4AF37] px-4 text-xs font-semibold text-[#060E1E] hover:bg-[#F3D574]"
                    >
                      Añadir al Top 10
                    </button>
                  </div>

                  <input
                    type="text"
                    value={customEntryNote}
                    onChange={(e) => setCustomEntryNote(e.target.value)}
                    placeholder="Comentario opcional para este puesto..."
                    className="min-h-[40px] w-full rounded-lg border border-slate-400/20 bg-[#060E1E] px-3 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </form>
              )}

              {activeCustomRanking.entries.length === 0 ? (
                <p className="rounded-2xl border border-slate-400/15 bg-[#0B172E] p-8 text-center text-sm text-slate-400">
                  Esta lista está vacía. Añade títulos de tu colección o entradas libres arriba.
                </p>
              ) : (
                <ol className="divide-y divide-slate-400/15 overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0B172E]">
                  {activeCustomRanking.entries.map((entry, idx) => {
                    const linkedMedia = entry.mediaId
                      ? items.find((i) => i.id === entry.mediaId)
                      : undefined;
                    return (
                      <li
                        key={entry.id}
                        className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[#10203F]/50 sm:flex-row sm:items-center sm:px-6"
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono-num text-sm font-bold ${
                              idx === 0
                                ? 'bg-[#D4AF37] text-[#060E1E]'
                                : 'border border-slate-400/20 bg-[#060E1E] text-[#F3D574]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div>
                            {linkedMedia ? (
                              <button
                                type="button"
                                onClick={() => onOpenItem(linkedMedia)}
                                className="font-display text-left text-base font-semibold text-white hover:text-[#F3D574]"
                              >
                                {entry.title}
                              </button>
                            ) : (
                              <p className="font-display text-base font-semibold text-white">
                                {entry.title}
                              </p>
                            )}
                            <p className="mt-0.5 text-xs text-slate-400">
                              <span className="text-[#F3D574]">{entry.subtitle}</span>
                              {entry.note ? ` · ${entry.note}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <span className="mr-2 inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[#F3D574]">
                            <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                            {entry.rating}/10
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveCustomEntry(idx, -1)}
                            aria-label="Subir puesto"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 disabled:opacity-30 hover:text-white"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeCustomRanking.entries.length - 1}
                            onClick={() => moveCustomEntry(idx, 1)}
                            aria-label="Bajar puesto"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-300 disabled:opacity-30 hover:text-white"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCustomEntry(entry.id)}
                            aria-label="Quitar del ranking"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 bg-[#060E1E] text-slate-400 hover:border-red-400/40 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
