import React, { useEffect, useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { AddMediaModal } from './components/modals/AddMediaModal';
import { MediaDetailModal } from './components/modals/MediaDetailModal';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { CollectionSection } from './components/sections/CollectionSection';
import { ExploreSection } from './components/sections/ExploreSection';
import { HomeSection } from './components/sections/HomeSection';
import { ProfileSection } from './components/sections/ProfileSection';
import { RankingsSection } from './components/sections/RankingsSection';
import {
  AppState,
  AppTab,
  CharacterRankItem,
  CustomRankingList,
  MediaItem,
  MediaStatus,
  UserProfile,
} from './types/media';
import {
  findDuplicateMedia,
  loadAppState,
  resetToSeedState,
  saveAppState,
} from './utils/storage';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleToggleFavorite = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? {
              ...item,
              isFavorite: !item.isFavorite,
              inCollection: true,
              updatedAt: new Date().toISOString(),
            }
          : item
      ),
    }));
  };

  const handleAddToCollection = (id: string) => {
    const target = appState.items.find((i) => i.id === id);
    if (!target) return;
    if (target.inCollection) {
      showToast(`"${target.title}" ya está en tu colección.`);
      return;
    }
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, inCollection: true, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
    showToast(`"${target.title}" guardado en tu colección.`);
  };

  const handleUpdateStatus = (id: string, status: MediaStatus) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
    showToast('Estado actualizado.');
  };

  const handleSaveItem = (updated: MediaItem): { ok: boolean; message?: string } => {
    const duplicate = findDuplicateMedia(
      appState.items,
      updated.title,
      updated.category,
      updated.id
    );
    if (duplicate) {
      return {
        ok: false,
        message: `Ya existe "${duplicate.title}" en esa misma categoría.`,
      };
    }

    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
    }));
    showToast(`Ficha de "${updated.title}" guardada.`);
    return { ok: true };
  };

  const handleAddNewItem = (
    newItem: MediaItem
  ): { ok: boolean; duplicateItem?: MediaItem; message?: string } => {
    const duplicate = findDuplicateMedia(
      appState.items,
      newItem.title,
      newItem.category
    );
    if (duplicate) {
      if (!duplicate.inCollection) {
        const promoted: MediaItem = {
          ...duplicate,
          inCollection: true,
          status: newItem.status,
          rating: newItem.rating ?? duplicate.rating,
          review: newItem.review || duplicate.review,
          startDate: newItem.startDate || duplicate.startDate,
          endDate: newItem.endDate || duplicate.endDate,
          isFavorite: newItem.isFavorite || duplicate.isFavorite,
          updatedAt: new Date().toISOString(),
        };
        setAppState((prev) => ({
          ...prev,
          items: prev.items.map((i) => (i.id === duplicate.id ? promoted : i)),
        }));
        showToast(`"${duplicate.title}" existía en el catálogo y se guardó en tu colección.`);
        return { ok: true };
      }
      return {
        ok: false,
        duplicateItem: duplicate,
        message: `Ya tienes "${duplicate.title}" registrado en esa categoría.`,
      };
    }

    setAppState((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
    showToast(`"${newItem.title}" añadido a tu colección.`);
    return { ok: true };
  };

  const handleDeleteItem = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
      customRankings: prev.customRankings.map((rank) => ({
        ...rank,
        entries: rank.entries.filter((entry) => entry.mediaId !== id),
      })),
    }));
    showToast('Título eliminado.');
  };

  const handleSaveCharacters = (characters: CharacterRankItem[]) => {
    setAppState((prev) => ({ ...prev, characters }));
  };

  const handleSaveCustomRankings = (customRankings: CustomRankingList[]) => {
    setAppState((prev) => ({ ...prev, customRankings }));
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setAppState((prev) => ({ ...prev, profile }));
  };

  const handleImportState = (imported: AppState) => {
    setAppState(imported);
    showToast('Copia de seguridad restaurada.');
  };

  const handleResetSeed = () => {
    const fresh = resetToSeedState();
    setAppState(fresh);
    showToast('Ejemplos iniciales restaurados.');
  };

  return (
    <div className="min-h-dvh bg-[#060E1E] text-slate-100">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pt-8 md:pb-14 lg:px-8">
        {activeTab === 'inicio' && (
          <HomeSection
            profile={appState.profile}
            items={appState.items}
            onOpenItem={setSelectedItem}
            onToggleFavorite={handleToggleFavorite}
            onNavigate={setActiveTab}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'explorar' && (
          <ExploreSection
            items={appState.items}
            onOpenItem={setSelectedItem}
            onToggleFavorite={handleToggleFavorite}
            onAddToCollection={handleAddToCollection}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'coleccion' && (
          <CollectionSection
            items={appState.items}
            onOpenItem={setSelectedItem}
            onUpdateStatus={handleUpdateStatus}
            onToggleFavorite={handleToggleFavorite}
            onDeleteItem={handleDeleteItem}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'rankings' && (
          <RankingsSection
            items={appState.items}
            characters={appState.characters}
            customRankings={appState.customRankings}
            onOpenItem={setSelectedItem}
            onSaveCharacters={handleSaveCharacters}
            onSaveCustomRankings={handleSaveCustomRankings}
          />
        )}

        {activeTab === 'perfil' && (
          <ProfileSection
            profile={appState.profile}
            items={appState.items}
            appState={appState}
            onUpdateProfile={handleUpdateProfile}
            onOpenItem={setSelectedItem}
            onToggleFavorite={handleToggleFavorite}
            onImportState={handleImportState}
            onResetSeed={handleResetSeed}
          />
        )}
      </main>

      <footer className="hidden border-t border-slate-400/15 py-6 text-center text-xs text-slate-500 md:block">
        BLUE RANK · Registro personal almacenado localmente en tu dispositivo
      </footer>

      <MediaDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />

      <AddMediaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddNewItem}
        onOpenExisting={(existing) => setSelectedItem(existing)}
      />

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-50 rounded-lg border border-[#D4AF37]/40 bg-[#0B172E]/95 px-4 py-2.5 text-xs font-medium text-[#F3D574] shadow-2xl backdrop-blur-md md:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
