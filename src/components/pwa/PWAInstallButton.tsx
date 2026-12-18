import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'inline' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="rounded-xl border border-[#1E335A] bg-[#0B172E] px-4 py-3 text-sm text-slate-300">
          BLUE RANK está instalada y lista para funcionar sin conexión en este dispositivo.
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D574] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Instalar aplicación</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#0B172E] px-4 py-2 text-sm font-medium text-[#F3D574] transition-colors hover:border-[#D4AF37] hover:bg-[#10203F] whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>Instalar en iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#1E335A] bg-[#0B172E] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-white">
                  Instalar BLUE RANK en iPhone o iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                <li>
                  1. Pulsa el botón <strong className="text-[#F3D574]">Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  2. Desliza hacia abajo y selecciona <strong className="text-[#F3D574]">Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  3. Confirma pulsando <strong className="text-[#F3D574]">Añadir</strong> para abrirla como aplicación.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-[#060E1E] transition-colors hover:bg-[#F3D574]"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <div className="rounded-xl border border-[#1E335A] bg-[#0B172E] px-4 py-3 text-xs leading-relaxed text-slate-300">
        Si tu navegador permite instalar aplicaciones web, usa el icono de instalación en la barra de direcciones o el menú del navegador para añadir BLUE RANK a tu escritorio o pantalla de inicio.
      </div>
    );
  }

  return null;
};
