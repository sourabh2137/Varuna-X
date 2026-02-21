import React from 'react';
import { useTranslation } from 'react-i18next';

export const Map: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">{t('map')}</h2>
      <div className="bg-gray-200 h-96 flex items-center justify-center">
        <p className="text-gray-500">Interactive map coming soon...</p>
      </div>
    </div>
  );
};