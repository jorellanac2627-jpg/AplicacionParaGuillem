import React from 'react';
import {
  BookmarkCheck,
  Compass,
  Home,
  Plus,
  Trophy,
  User,
} from 'lucide-react';
import { AppTab } from '../../types/media';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenAddModal: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'explorar', label: 'Explorar', icon: Compass },
  { id: 'coleccion', label: 'Colección', icon: BookmarkCheck },
  { id: 'rankings', label: 'Rankings', icon: Trophy },
  { id: 'perfil', label: 'Perfil', icon: User },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddModal,
}) => {
  return (
    <>
      {/* Desktop Top Bar: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-400/15 bg-[#060E1E]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16 lg:px-8">
          {/* Zone 1: Brand wordmark (single line, no extra pills/badges) */}
          <button
            type="button"
            onClick={() => onSelectTab('inicio')}
            className="font-display text-lg font-bold tracking-wide text-[#F3D574] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] md:text-xl"
          >
            BLUE RANK
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF37] ${
                    isActive
                      ? 'text-[#F3D574]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#D4AF37]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D574] whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Añadir título</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation) */}
      <nav
        aria-label="Navegación inferior móvil"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-400/15 bg-[#060E1E]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  isActive ? 'text-[#F3D574]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? 'text-[#D4AF37]' : ''}`}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
