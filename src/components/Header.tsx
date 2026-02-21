import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  children?: React.ReactNode;
}

export const Header: React.FC<Props> = ({ children }) => {
  const { t } = useTranslation();
  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 text-white p-4 shadow-2xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-3xl">💧</span>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{t('title')}</h1>
        </div>
        {children}
      </div>
    </header>
  );
};