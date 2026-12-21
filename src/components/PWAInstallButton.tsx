import {Download, Share, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'subtle';
  className?: string;
}

export function PWAInstallButton({variant = 'default', className = ''}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'default'
      ? 'inline-flex items-center justify-center gap-2 rounded-full bg-[#013446] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#0D4B61] transition-colors min-h-[44px] w-full'
      : 'inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD8DD] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#013446] hover:bg-[#EBF0F2] transition-colors min-h-[44px] w-full';

  if (isInstallable) {
    return (
      <button onClick={() => void install()} className={`${baseClass} ${className}`}>
        <Download className="w-4 h-4 shrink-0" />
        <span className="whitespace-nowrap">Instalar aplicativo</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button onClick={() => setShowIOSGuide(true)} className={`${baseClass} ${className}`}>
          <Share className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Instalar no iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#012533]/45 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-[#FFFFFF] border border-[#D4DFE3] p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-editorial text-2xl font-semibold text-[#013446]">
                  Instalar na tela inicial
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-9 h-9 -mr-1 -mt-1 rounded-full flex items-center justify-center text-[#4D6D79] hover:bg-[#E7EFF2] transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#2A5463]">
                <li>
                  1. Toque no botão <strong className="text-[#013446]">Compartilhar</strong> na barra inferior do Safari.
                </li>
                <li>
                  2. Role as opções e toque em <strong className="text-[#013446]">Adicionar à Tela de Início</strong>.
                </li>
                <li>
                  3. Confirme tocando em <strong className="text-[#013446]">Adicionar</strong>.
                </li>
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-full bg-[#013446] py-3 text-sm font-medium text-[#FFFFFF] hover:bg-[#0D4B61] transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
