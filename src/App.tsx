import React, { useState } from 'react';
import { Wand2, Map as MapIcon, Calendar as CalendarIcon } from 'lucide-react';
import PhotoDecorator from './PhotoDecorator';
import MapDecorator from './MapDecorator';
import CalendarView from './CalendarView';
import Login from './Login';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'photo' | 'map' | 'calendar'>('photo');

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto mb-8 flex justify-center">
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-stone-200 inline-flex flex-wrap justify-center">
          <button
            onClick={() => setActiveTab('photo')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'photo'
                ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
            }`}
          >
            <Wand2 className="w-5 h-5" />
            Decorador por Foto
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'map'
                ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
            }`}
          >
            <MapIcon className="w-5 h-5" />
            Plano Zenital (Mapa)
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'calendar'
                ? 'bg-fuchsia-50 text-fuchsia-700 shadow-sm'
                : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
            Memoria Creativa
          </button>
        </div>
      </div>

      {activeTab === 'photo' && <PhotoDecorator />}
      {activeTab === 'map' && <MapDecorator />}
      {activeTab === 'calendar' && <CalendarView />}
    </div>
  );
}
