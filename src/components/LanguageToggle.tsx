import React from 'react';
import { Languages } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';

/** EN | ID switch. The choice is saved with the game and applies to every label that uses t(). */
export const LanguageToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const t = useT();
  const language = useGameStore((s) => s.language);
  const setLanguage = useGameStore((s) => s.setLanguage);
  return (
    <div
      role="group"
      aria-label={t('Language')}
      title={t('Language')}
      className={`inline-flex items-center overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-[11px] font-bold ${className}`}
    >
      <Languages className="mx-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      {(['en', 'id'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          aria-pressed={language === code}
          className={`px-2 py-1.5 uppercase transition ${
            language === code ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
};
