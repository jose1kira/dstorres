import React, { useState, useRef, DragEvent, useEffect } from 'react';
import { Moon, Martini, Sparkles, Route, Crown, Map as MapIcon, Palette, GripVertical, Info, Trash2, SquareDashed, Eye, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface BaseItem {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  borderColor: string;
  width: number; // Width in pixels (representing real-world scale)
  height: number; // Height in pixels (representing real-world scale)
}

interface ZoneType {
  id: string;
  name: string;
  color: string;
  bg: string;
  borderColor: string;
  imageSeed: string;
}

interface PlacedItem {
  instanceId: string;
  baseItem: BaseItem;
  x: number;
  y: number;
}

interface PlacedZone {
  instanceId: string;
  zoneType: ZoneType;
  x: number;
  y: number;
}

const FINCAS = [
  { id: 'f1', name: 'Finca Tradicional Silletera' },
  { id: 'f2', name: 'Finca Cafetera Clásica' },
  { id: 'f3', name: 'Finca Moderna Campestre' },
  { id: 'f4', name: 'Finca Rústica de Piedra' },
  { id: 'f5', name: 'Finca Colonial Antioqueña' },
  { id: 'f6', name: 'Finca de Lujo con Piscina' },
];

const THEMES = [
  { id: 't1', name: 'Día Soleado', overlay: 'bg-transparent', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  { id: 't2', name: 'Atardecer', overlay: 'bg-orange-900/30 mix-blend-multiply', badge: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 't3', name: 'Noche Neón', overlay: 'bg-indigo-950/70 mix-blend-multiply', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { id: 't4', name: 'Misterio Bosque', overlay: 'bg-emerald-950/60 mix-blend-multiply', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
];

const ZONE_TYPES: ZoneType[] = [
  { id: 'z1', name: 'Zona VIP', color: 'text-purple-800', bg: 'bg-purple-500/20', borderColor: 'border-purple-500', imageSeed: 'lounge,luxury' },
  { id: 'z2', name: 'Zona de Comidas', color: 'text-orange-800', bg: 'bg-orange-500/20', borderColor: 'border-orange-500', imageSeed: 'banquet,dining' },
  { id: 'z3', name: 'Pista de Baile', color: 'text-pink-800', bg: 'bg-pink-500/20', borderColor: 'border-pink-500', imageSeed: 'dancefloor,party' },
  { id: 'z4', name: 'Escenario', color: 'text-blue-800', bg: 'bg-blue-500/20', borderColor: 'border-blue-500', imageSeed: 'stage,concert' },
];

const ITEMS: BaseItem[] = [
  { id: 'i1', name: 'Carroza 15 Años', icon: Crown, color: 'text-white', bg: 'bg-pink-500', borderColor: 'border-pink-700', width: 120, height: 120 }, // 3m x 3m approx
  { id: 'i2', name: 'Pasarela', icon: Route, color: 'text-white', bg: 'bg-purple-600', borderColor: 'border-purple-800', width: 60, height: 240 }, // 1.5m x 6m approx
  { id: 'i3', name: 'Luces de Entrada', icon: Sparkles, color: 'text-black', bg: 'bg-yellow-400', borderColor: 'border-yellow-600', width: 80, height: 40 }, // 2m x 1m approx
  { id: 'i4', name: 'Barra Molecular', icon: Martini, color: 'text-white', bg: 'bg-cyan-500', borderColor: 'border-cyan-700', width: 240, height: 80 }, // 6m x 2m approx
  { id: 'i5', name: 'Luna Gigante', icon: Moon, color: 'text-white', bg: 'bg-blue-600', borderColor: 'border-blue-800', width: 160, height: 160 }, // 4m x 4m approx
];

// Helper to render random-looking trees for the map
const renderTrees = (seed: number, count: number) => {
  const trees = [];
  for (let i = 0; i < count; i++) {
    const x = Math.sin(seed * i * 1.2) * 600 + 600;
    const y = Math.cos(seed * i * 1.7) * 400 + 400;
    const r = Math.abs(Math.sin(seed * i)) * 15 + 10;
    trees.push(
      <g key={i} transform={`translate(${x}, ${y})`}>
        <circle cx="0" cy="0" r={r} fill="#065f46" opacity="0.8" />
        <circle cx="-2" cy="-2" r={r * 0.8} fill="#047857" />
      </g>
    );
  }
  return trees;
};

const MapBackground = ({ fincaId }: { fincaId: string }) => {
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
      {/* Base Grass */}
      <rect width="1200" height="800" fill="#10b981" />
      
      {/* Main Road (Bottom) */}
      <path d="M 0 700 Q 600 650 1200 750 L 1200 800 L 0 800 Z" fill="#374151" />
      <path d="M 0 725 Q 600 675 1200 775" stroke="#facc15" strokeWidth="4" strokeDasharray="15,15" fill="none" />
      <text x="50" y="780" fill="#9ca3af" fontSize="24" fontFamily="sans-serif" fontWeight="bold" transform="rotate(-2 50 780)">Vía Principal</text>

      {/* Dynamic Finca Content */}
      {fincaId === 'f1' && (
        <g>
          <path d="M 400 800 Q 450 500 600 400" stroke="#78716c" strokeWidth="30" fill="none" />
          <rect x="500" y="250" width="200" height="150" fill="#991b1b" rx="8" />
          <rect x="520" y="270" width="160" height="110" fill="#fcd34d" rx="4" />
          <circle cx="400" cy="300" r="40" fill="#ec4899" />
          <circle cx="430" cy="260" r="30" fill="#a855f7" />
          <circle cx="750" cy="350" r="50" fill="#eab308" />
          {renderTrees(1, 60)}
        </g>
      )}

      {fincaId === 'f2' && (
        <g>
          <path d="M 600 800 L 600 400" stroke="#a8a29e" strokeWidth="40" fill="none" />
          {[...Array(8)].map((_, i) => (
            <line key={i} x1="100" y1="100" transform={`translate(0, ${i * 40})`} x2="400" y2="100" stroke="#064e3b" strokeWidth="15" strokeDasharray="20,10" />
          ))}
          <rect x="500" y="200" width="150" height="200" fill="#7f1d1d" />
          <rect x="650" y="250" width="200" height="150" fill="#d6d3d1" />
          {renderTrees(2, 40)}
        </g>
      )}

      {fincaId === 'f3' && (
        <g>
          <path d="M 800 800 L 600 500 L 600 200" stroke="#d4d4d8" strokeWidth="25" fill="none" />
          <rect x="450" y="150" width="300" height="150" fill="#f4f4f5" />
          <rect x="480" y="350" width="240" height="100" fill="#38bdf8" rx="10" />
          <rect x="480" y="320" width="240" height="30" fill="#e5e7eb" />
          {renderTrees(3, 30)}
        </g>
      )}

      {fincaId === 'f4' && (
        <g>
          <path d="M 300 800 Q 500 500 400 300" stroke="#57534e" strokeWidth="20" fill="none" />
          <polygon points="350,200 500,150 600,250 450,350" fill="#78716c" />
          <ellipse cx="800" cy="300" rx="150" ry="100" fill="#0ea5e9" />
          <circle cx="450" cy="450" r="30" fill="#44403c" />
          <circle cx="450" cy="450" r="10" fill="#f97316" />
          {renderTrees(4, 70)}
        </g>
      )}

      {fincaId === 'f5' && (
        <g>
          <path d="M 600 800 L 600 550" stroke="#a8a29e" strokeWidth="30" fill="none" />
          <rect x="400" y="150" width="400" height="400" fill="#991b1b" />
          <rect x="450" y="200" width="300" height="300" fill="#e5e5e5" />
          <circle cx="600" cy="350" r="40" fill="#3b82f6" />
          {renderTrees(5, 50)}
        </g>
      )}

      {fincaId === 'f6' && (
        <g>
          <path d="M 400 800 L 400 500 L 600 500" stroke="#e5e7eb" strokeWidth="40" fill="none" />
          <path d="M 500 100 L 900 100 L 900 300 L 700 300 L 700 400 L 500 400 Z" fill="#171717" />
          <path d="M 650 450 L 1000 450 L 1000 650 L 650 650 Z" fill="#06b6d4" rx="30" />
          <circle cx="900" cy="550" r="30" fill="#0891b2" />
          <rect x="150" y="200" width="200" height="350" fill="#15803d" stroke="#ffffff" strokeWidth="4" />
          <line x1="150" y1="375" x2="350" y2="375" stroke="#ffffff" strokeWidth="4" />
          {renderTrees(6, 40)}
        </g>
      )}
    </svg>
  );
};

export default function MapDecorator() {
  const [selectedFinca, setSelectedFinca] = useState(FINCAS[0]);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  const [placedZones, setPlacedZones] = useState<PlacedZone[]>([]);
  const [viewingZone, setViewingZone] = useState<PlacedZone | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGeneratedImage(null);
    setIsGenerating(false);
    setGenerationError(null);
  }, [viewingZone]);

  const handleGenerateImage = async (zone: PlacedZone) => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });
      
      const itemsInZone = placedItems.filter(item => 
        Math.abs(item.x - zone.x) < 150 && Math.abs(item.y - zone.y) < 150
      );
      const itemNames = itemsInZone.map(item => item.baseItem.name).join(', ');
      
      const prompt = `A highly realistic, first-person view of a 15 años (Quinceañera) party. 
      Location: ${selectedFinca.name}. 
      Theme: ${selectedTheme.name}. 
      Zone: ${zone.zoneType.name}. 
      The scene must include the following elements: ${itemNames || 'elegant party decorations'}. 
      The atmosphere should be festive, luxurious, and magical, matching the theme and location. 
      High quality, photorealistic, 8k resolution, cinematic lighting.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: "1K"
          }
        }
      });

      let imageUrl = null;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64EncodeString}`;
          break;
        }
      }

      if (imageUrl) {
        setGeneratedImage(imageUrl);
      } else {
        throw new Error("No image data returned");
      }
    } catch (error) {
      console.error("Error generating image:", error);
      setGenerationError("Hubo un error al generar la imagen. Por favor, intenta de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDragStart = (e: DragEvent, item: any, isNew: boolean, dragType: 'item' | 'zone', instanceId?: string) => {
    e.dataTransfer.setData('itemId', item.id);
    e.dataTransfer.setData('isNew', isNew.toString());
    e.dataTransfer.setData('dragType', dragType);
    if (instanceId) {
      e.dataTransfer.setData('instanceId', instanceId);
    }
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const isNew = e.dataTransfer.getData('isNew') === 'true';
    const dragType = e.dataTransfer.getData('dragType');
    const itemId = e.dataTransfer.getData('itemId');

    if (dragType === 'zone') {
      if (isNew) {
        const zoneType = ZONE_TYPES.find((z) => z.id === itemId);
        if (zoneType) {
          setPlacedZones([...placedZones, {
            instanceId: `zone-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            zoneType,
            x,
            y,
          }]);
        }
      } else {
        const instanceId = e.dataTransfer.getData('instanceId');
        const oldZone = placedZones.find(z => z.instanceId === instanceId);
        
        if (oldZone) {
          const dx = x - oldZone.x;
          const dy = y - oldZone.y;
          
          // Move items that are inside the zone along with it
          const itemsToMove = placedItems.filter(item => 
            Math.abs(item.x - oldZone.x) < 150 && Math.abs(item.y - oldZone.y) < 150
          );
          
          if (itemsToMove.length > 0) {
            setPlacedItems(prev => prev.map(item => 
              itemsToMove.includes(item) ? { ...item, x: item.x + dx, y: item.y + dy } : item
            ));
          }

          setPlacedZones(placedZones.map((z) => z.instanceId === instanceId ? { ...z, x, y } : z));
        }
      }
    } else if (dragType === 'item') {
      if (isNew) {
        const baseItem = ITEMS.find((i) => i.id === itemId);
        if (baseItem) {
          setPlacedItems([...placedItems, {
            instanceId: `inst-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            baseItem,
            x,
            y,
          }]);
        }
      } else {
        const instanceId = e.dataTransfer.getData('instanceId');
        setPlacedItems(placedItems.map((item) => item.instanceId === instanceId ? { ...item, x, y } : item));
      }
    }
  };

  const handleRemoveItem = (instanceId: string) => {
    setPlacedItems(placedItems.filter((item) => item.instanceId !== instanceId));
  };

  const handleRemoveZone = (instanceId: string) => {
    setPlacedZones(placedZones.filter((z) => z.instanceId !== instanceId));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex h-[calc(100vh-12rem)] w-full bg-gray-100 text-gray-900 font-sans overflow-hidden rounded-3xl shadow-2xl border border-gray-200">
        {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-600" />
            Banquet Builder
          </h1>
          <p className="text-sm text-gray-500 mt-1">Diseña experiencias únicas</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Configuración */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <MapIcon className="w-4 h-4" /> Entorno
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Locación (Finca)</label>
                <select
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={selectedFinca.id}
                  onChange={(e) => setSelectedFinca(FINCAS.find(f => f.id === e.target.value) || FINCAS[0])}
                >
                  {FINCAS.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Temática Base</label>
                <select
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={selectedTheme.id}
                  onChange={(e) => setSelectedTheme(THEMES.find(t => t.id === e.target.value) || THEMES[0])}
                >
                  {THEMES.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Zonas */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <SquareDashed className="w-4 h-4" /> Zonas
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {ZONE_TYPES.map(zone => (
                <div
                  key={zone.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, zone, true, 'zone')}
                  className={`p-3 border-2 border-dashed ${zone.borderColor} ${zone.bg} rounded-xl cursor-grab active:cursor-grabbing hover:shadow-md transition-all flex flex-col items-center justify-center gap-2 text-center`}
                >
                  <span className={`text-xs font-bold ${zone.color}`}>{zone.name}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Inventario */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Palette className="w-4 h-4" /> Elementos
            </h2>
            <p className="text-xs text-gray-500 mb-2">Arrastra los elementos a las zonas</p>

            <div className="grid grid-cols-1 gap-3">
              {ITEMS.map(item => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item, true, 'item')}
                  className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md transition-all group"
                >
                  <div className={`p-2 rounded-lg ${item.bg} ${item.color} group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  <GripVertical className="w-4 h-4 text-gray-300 ml-auto" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>

      {/* Canvas Area */}
      <main className="flex-1 flex flex-col relative bg-emerald-600">
        {/* Toolbar / Status */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-white/20 pointer-events-auto flex items-center gap-2">
            <span className="text-sm font-medium text-gray-800">{selectedFinca.name}</span>
            <span className="text-gray-300">|</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${selectedTheme.badge}`}>
              {selectedTheme.name}
            </span>
          </div>

          <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-white/20 pointer-events-auto flex items-center gap-2 text-sm text-gray-600">
            <Info className="w-4 h-4" />
            Arrastra zonas y luego elementos dentro de ellas
          </div>
        </div>

        {/* Drop Zone */}
        <div
          ref={canvasRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="flex-1 relative overflow-hidden cursor-crosshair"
        >
          {/* SVG Map Background */}
          <MapBackground fincaId={selectedFinca.id} />

          {/* Theme Overlay */}
          <div className={`absolute inset-0 transition-colors duration-700 pointer-events-none ${selectedTheme.overlay}`} />

          {/* Placed Zones (Rendered first so they are behind items) */}
          {placedZones.map(zone => (
            <div
              key={zone.instanceId}
              draggable
              onDragStart={(e) => handleDragStart(e, zone.zoneType, false, 'zone', zone.instanceId)}
              className={`absolute w-[300px] h-[300px] border-4 border-dashed rounded-3xl cursor-grab active:cursor-grabbing group flex flex-col items-center justify-center transition-colors z-0 ${zone.zoneType.bg} ${zone.zoneType.borderColor}`}
              style={{
                left: zone.x,
                top: zone.y,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <div className={`text-xl font-black ${zone.zoneType.color} opacity-40 pointer-events-none uppercase tracking-widest`}>
                {zone.zoneType.name}
              </div>
              
              {/* Actions */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); setViewingZone(zone); }}
                  className="bg-white text-gray-800 p-2.5 rounded-full shadow-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                  title="Ver Experiencia (1ra Persona)"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemoveZone(zone.instanceId); }}
                  className="bg-red-500 text-white p-2.5 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                  title="Eliminar Zona"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}

          {/* Placed Items */}
          {placedItems.map(item => (
            <div
              key={item.instanceId}
              draggable
              onDragStart={(e) => handleDragStart(e, item.baseItem, false, 'item', item.instanceId)}
              onDoubleClick={() => handleRemoveItem(item.instanceId)}
              className="absolute cursor-grab active:cursor-grabbing group flex flex-col items-center justify-center z-10"
              style={{
                left: item.x,
                top: item.y,
                width: item.baseItem.width,
                height: item.baseItem.height,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {/* Map Marker Style */}
              <div 
                className={`relative flex items-center justify-center w-full h-full rounded-xl shadow-2xl border-4 ${item.baseItem.bg} ${item.baseItem.borderColor} ${item.baseItem.color} hover:scale-105 transition-transform z-10`}
              >
                <item.baseItem.icon className="w-8 h-8 opacity-80" />
                
                {/* Delete indicator hint */}
                <div 
                  className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-sm hover:bg-red-600 hover:scale-125 z-20" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveItem(item.instanceId);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </div>
              </div>

              {/* Label below marker */}
              <div className="absolute -bottom-8 bg-gray-900/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg whitespace-nowrap border border-gray-700 pointer-events-none">
                {item.baseItem.name}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* First Person View Modal */}
      {viewingZone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-8">
          <div className="bg-white rounded-3xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setViewingZone(null)}
              className="absolute top-4 right-4 z-20 bg-black/50 text-white p-2 rounded-full hover:bg-black/80 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50 z-10">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Eye className="w-6 h-6 text-indigo-600" />
                  Vista en Primera Persona
                </h2>
                <p className="text-gray-500 font-medium mt-1">Experiencia: {viewingZone.zoneType.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">{selectedFinca.name}</p>
                <p className="text-sm text-gray-500">Temática: {selectedTheme.name}</p>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex bg-gray-100 overflow-hidden">
              {/* Image Preview */}
              <div className="flex-1 relative overflow-hidden bg-black flex flex-col items-center justify-center">
                {generatedImage ? (
                  <img 
                    src={generatedImage} 
                    alt="First person view generated by AI"
                    className="w-full h-full object-cover opacity-90"
                  />
                ) : (
                  <>
                    <img 
                      src={`https://picsum.photos/seed/${viewingZone.instanceId}/1200/800`} 
                      alt="First person view placeholder"
                      className="absolute inset-0 w-full h-full object-cover opacity-40 blur-sm"
                    />
                    <div className="relative z-10 flex flex-col items-center text-center p-8 bg-black/50 rounded-2xl backdrop-blur-md border border-white/10 max-w-md">
                      <Sparkles className="w-12 h-12 text-indigo-400 mb-4" />
                      <h3 className="text-2xl font-bold text-white mb-2">Visualización con IA</h3>
                      <p className="text-gray-300 mb-6">Genera una imagen realista de cómo se verá esta zona con los elementos que has colocado.</p>
                      
                      {generationError && (
                        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                          {generationError}
                        </div>
                      )}
                      
                      <button
                        onClick={() => handleGenerateImage(viewingZone)}
                        disabled={isGenerating}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Generando magia...
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-5 h-5" />
                            Generar Imagen
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
                
                {/* Theme Overlay on Image */}
                <div className={`absolute inset-0 ${selectedTheme.overlay} pointer-events-none`} />
                
                {/* Overlay Text */}
                <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white pointer-events-none">
                  <h3 className="text-4xl font-black mb-2 tracking-tight">{viewingZone.zoneType.name}</h3>
                  <p className="text-lg text-gray-200 font-medium">Así se sentirá estar en esta zona durante el evento.</p>
                </div>
              </div>

              {/* Items List */}
              <div className="w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto flex flex-col">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Elementos en esta zona</h3>
                
                {(() => {
                  // Calculate which items are inside this zone (150px radius from center)
                  const itemsInZone = placedItems.filter(item => 
                    Math.abs(item.x - viewingZone.x) < 150 && Math.abs(item.y - viewingZone.y) < 150
                  );

                  if (itemsInZone.length === 0) {
                    return (
                      <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400">
                        <SquareDashed className="w-16 h-16 mb-4 opacity-20" />
                        <p className="text-sm font-medium text-gray-600">Zona vacía</p>
                        <p className="text-xs mt-2">Cierra esta vista y arrastra elementos dentro del recuadro punteado para enriquecer la experiencia.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {itemsInZone.map(item => (
                        <div key={item.instanceId} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm">
                          <div className={`p-3 rounded-xl shadow-inner ${item.baseItem.bg} ${item.baseItem.color}`}>
                            <item.baseItem.icon className="w-6 h-6" />
                          </div>
                          <span className="font-bold text-gray-700">{item.baseItem.name}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>

      <div className="flex justify-end">
        <button type="button" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition-colors shadow-sm">
          Agregar a evento
        </button>
      </div>
    </div>
  );
}

