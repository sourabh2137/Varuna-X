import React from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation();

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' }
  ];

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-300">🌐</span>
      <select
        value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="px-3 py-1.5 bg-slate-700 text-sm border border-slate-600 rounded-lg text-white hover:border-cyan-500/50 focus:outline-none focus:border-cyan-500 transition-colors"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code} className="bg-slate-800 text-white">
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};