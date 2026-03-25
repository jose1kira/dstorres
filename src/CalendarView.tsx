import React from 'react';
import { Plus, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';

// Mock Data
const MOCK_EVENTS = [
  {
    id: 1,
    date: '2026-03-15',
    day: 15,
    title: 'Boda de Ana y Luis',
    time: '16:00 - 02:00',
    location: 'Finca Los Olivos',
    description: 'Boda estilo rústico con 150 invitados. Incluye pista de baile de madera, luces vintage, zona lounge y banquete al aire libre.',
    color: 'indigo'
  },
  {
    id: 2,
    date: '2026-03-20',
    day: 20,
    title: 'Evento Corporativo TechCorp',
    time: '09:00 - 18:00',
    location: 'Hacienda San José',
    description: 'Aniversario de la empresa. Incluye escenario principal con pantallas LED, mesas de conferencia y zona de catering.',
    color: 'emerald'
  },
  {
    id: 3,
    date: '2026-03-25',
    day: 25,
    title: 'Fiesta de XV Años - Sofía',
    time: '19:00 - 03:00',
    location: 'Jardín Botánico',
    description: 'Temática neón y moderna. Incluye pista iluminada, DJ booth, zona de fotos con luces de neón y mesas de postres.',
    color: 'fuchsia'
  },
  {
    id: 4,
    date: '2026-03-28',
    day: 28,
    title: 'Boda Civil - Carlos y María',
    time: '12:00 - 20:00',
    location: 'Finca Los Olivos',
    description: 'Evento íntimo de día. Incluye carpa transparente, sillas tiffany, arreglos florales primaverales y música en vivo.',
    color: 'amber'
  }
];

const DAYS_OF_WEEK = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function CalendarView() {
  // Generar días del mes (Marzo 2026 empieza en Domingo y tiene 31 días)
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-stone-800">Calendario de Eventos</h2>
          <p className="text-stone-500">Gestiona y visualiza las fechas de tus próximos montajes.</p>
        </div>
        {/* Botón 1: Agregar Evento */}
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus className="w-5 h-5" />
          Agregar evento
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid (Left Side) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col">
          {/* Calendar Header */}
          <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
            <h3 className="text-lg font-semibold text-stone-800">Marzo 2026</h3>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-stone-200 rounded-lg text-stone-600 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-stone-200 rounded-lg text-stone-600 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Calendar Body */}
          <div className="p-4 flex-1">
            <div className="grid grid-cols-7 gap-px mb-2">
              {DAYS_OF_WEEK.map(day => (
                <div key={day} className="text-center text-xs font-semibold text-stone-400 uppercase tracking-wider py-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 auto-rows-fr">
              {daysInMonth.map(day => {
                const dayEvents = MOCK_EVENTS.filter(e => e.day === day);
                return (
                  <div 
                    key={day} 
                    className="min-h-[100px] border border-stone-100 rounded-xl p-2 hover:border-indigo-200 transition-colors flex flex-col"
                  >
                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${day === 23 ? 'bg-indigo-600 text-white' : 'text-stone-600'}`}>
                      {day}
                    </span>
                    
                    <div className="mt-1 flex-1 flex flex-col gap-1">
                      {dayEvents.map(event => (
                        <div 
                          key={event.id}
                          className={`group relative p-1.5 rounded-lg border transition-all cursor-pointer overflow-hidden
                            ${event.color === 'indigo' ? 'bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-600' : ''}
                            ${event.color === 'emerald' ? 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-600' : ''}
                            ${event.color === 'fuchsia' ? 'bg-fuchsia-50 border-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-600' : ''}
                            ${event.color === 'amber' ? 'bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-500' : ''}
                          `}
                        >
                          {/* Default View */}
                          <div className="group-hover:opacity-0 transition-opacity duration-200">
                            <p className="text-[10px] font-bold truncate leading-tight">{event.title}</p>
                            <p className="text-[9px] opacity-80 truncate mt-0.5">{event.time}</p>
                          </div>
                          
                          {/* Hover View (Ver detalles) */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <span className="text-xs font-medium text-white">Ver detalles</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Upcoming Events List (Right Side) */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 flex flex-col h-full">
          <div className="p-5 border-b border-stone-100 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-stone-800">Próximos Eventos</h3>
            {/* Botón 2: Agregar Evento */}
            <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Agregar evento">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            {MOCK_EVENTS.map(event => (
              <div key={event.id} className="group p-4 rounded-xl border border-stone-100 hover:border-indigo-200 hover:shadow-md transition-all bg-stone-50/50 hover:bg-white cursor-pointer relative overflow-hidden">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-stone-800 group-hover:text-indigo-700 transition-colors">{event.title}</h4>
                  <span className={`text-xs font-bold px-2 py-1 rounded-md 
                    ${event.color === 'indigo' ? 'bg-indigo-100 text-indigo-700' : ''}
                    ${event.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' : ''}
                    ${event.color === 'fuchsia' ? 'bg-fuchsia-100 text-fuchsia-700' : ''}
                    ${event.color === 'amber' ? 'bg-amber-100 text-amber-700' : ''}
                  `}>
                    {event.date}
                  </span>
                </div>
                
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{event.location}</span>
                  </div>
                </div>
                
                <p className="text-sm text-stone-600 leading-relaxed">
                  {event.description}
                </p>

                {/* Hover overlay button for the list item */}
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-xs font-medium px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors">
                    Ver detalles
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t border-stone-100 bg-stone-50/50 rounded-b-2xl">
            <button className="w-full py-2.5 border-2 border-dashed border-stone-300 text-stone-500 rounded-xl font-medium hover:border-indigo-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" />
              Agregar nuevo evento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
