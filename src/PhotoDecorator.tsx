import { GoogleGenAI } from '@google/genai';
import { ImageIcon, Loader2, Upload, Wand2, Target } from 'lucide-react';
import React, { useRef, useState } from 'react';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

const VENUES = [
  { id: 'v1', name: 'Finca / Campo abierto', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80' },
  { id: 'v2', name: 'Salón de eventos grande', url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80' },
  { id: 'v3', name: 'Jardín de hacienda', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80' },
];

const THEMES = [
  { id: '', name: 'Ninguna en particular' },
  { id: 'boda_clasica', name: 'Boda clásica y elegante' },
  { id: 'boda_rustica', name: 'Boda rústica / Campestre' },
  { id: 'boda_boho', name: 'Boda boho chic' },
  { id: 'boda_playa', name: 'Boda en la playa / Tropical' },
  { id: 'boda_vintage', name: 'Boda vintage' },
  { id: 'xv_princesa', name: '15 Años - Princesa / Cuento de hadas' },
  { id: 'xv_hollywood', name: '15 Años - Hollywood / Glamour' },
  { id: 'xv_neon', name: '15 Años - Neón / Glow party' },
  { id: 'xv_bosque', name: '15 Años - Bosque encantado' },
  { id: 'xv_paris', name: '15 Años - Temática de París' },
];

const DECORATIONS = [
  { id: 'globos', name: 'Globos' },
  { id: 'guirnaldas', name: 'Guirnaldas' },
  { id: 'mesa_dulces', name: 'Mesa de dulces' },
  { id: 'flores', name: 'Arreglos florales' },
  { id: 'pastel', name: 'Pastel de cumpleaños' },
  { id: 'letrero', name: 'Letrero luminoso' },
  { id: 'custom', name: 'Personalizado / Solo texto' },
];

const COLORS = [
  { id: '', name: 'Cualquiera / No especificar' },
  { id: 'rojo', name: 'Rojo' },
  { id: 'azul', name: 'Azul' },
  { id: 'rosa', name: 'Rosa' },
  { id: 'dorado', name: 'Dorado' },
  { id: 'plateado', name: 'Plateado' },
  { id: 'blanco', name: 'Blanco' },
  { id: 'negro', name: 'Negro' },
  { id: 'verde', name: 'Verde' },
  { id: 'amarillo', name: 'Amarillo' },
  { id: 'morado', name: 'Morado' },
];

export default function PhotoDecorator() {
  const [selectedVenue, setSelectedVenue] = useState<string>(VENUES[0].id);
  const [uploadedVenue, setUploadedVenue] = useState<{ data: string; mimeType: string } | null>(null);
  
  const [selectedDecoration, setSelectedDecoration] = useState<string>(DECORATIONS[0].id);
  const [uploadedDecoration, setUploadedDecoration] = useState<{ data: string; mimeType: string } | null>(null);
  
  const [customText, setCustomText] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedTheme, setSelectedTheme] = useState<string>('');
  const [targetPosition, setTargetPosition] = useState<{ x: number; y: number } | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const venueInputRef = useRef<HTMLInputElement>(null);
  const decorationInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFileState: React.Dispatch<React.SetStateAction<{ data: string; mimeType: string } | null>>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setFileState({ data: base64Data, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const getBase64FromUrl = async (url: string): Promise<{ data: string; mimeType: string }> => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve({
          data: result.split(',')[1],
          mimeType: blob.type || 'image/jpeg',
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (isGenerating || generatedImage) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setTargetPosition({ x, y });
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      let venueData: { data: string; mimeType: string };
      
      if (selectedVenue === 'upload' && uploadedVenue) {
        venueData = uploadedVenue;
      } else {
        const venue = VENUES.find((v) => v.id === selectedVenue);
        if (!venue) throw new Error('No venue selected');
        venueData = await getBase64FromUrl(venue.url);
      }

      const parts: any[] = [
        {
          inlineData: {
            data: venueData.data,
            mimeType: venueData.mimeType,
          },
        },
      ];

      if (uploadedDecoration) {
        parts.push({
          inlineData: {
            data: uploadedDecoration.data,
            mimeType: uploadedDecoration.mimeType,
          },
        });
      }

      let promptText = 'Edita esta imagen para añadir decoraciones de fiesta. ';
      
      if (selectedTheme) {
        const theme = THEMES.find(t => t.id === selectedTheme);
        promptText += `La temática general del evento es: ${theme?.name}. `;
      }

      if (uploadedDecoration) {
        promptText += 'Usa la segunda imagen proporcionada como referencia para el estilo o el objeto decorativo a añadir. ';
      }

      if (selectedDecoration !== 'custom') {
        const dec = DECORATIONS.find((d) => d.id === selectedDecoration);
        promptText += `Añade: ${dec?.name}. `;
      }

      if (customText) {
        promptText += `Detalles adicionales: ${customText}. `;
      }

      if (selectedColor) {
        promptText += `El color principal de la decoración debe ser: ${selectedColor}. `;
      }

      if (targetPosition) {
        promptText += `MUY IMPORTANTE: Coloca la decoración principal exactamente en la posición relativa (X: ${Math.round(targetPosition.x)}%, Y: ${Math.round(targetPosition.y)}%) de la imagen base. `;
      }

      promptText += 'Asegúrate de que la decoración se integre de forma natural, con la iluminación y perspectiva correctas en el entorno de la imagen base.';

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImage(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error('No se pudo generar la imagen. Intenta de nuevo.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocurrió un error al generar la decoración.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight text-stone-800 flex items-center gap-3">
          <Wand2 className="w-8 h-8 text-indigo-600" />
          Decorador por Foto
        </h1>
        <p className="text-stone-500 mt-2 text-lg">
          Diseña la fiesta perfecta sobre una fotografía. Selecciona un lugar, elige tus decoraciones y deja que la IA haga la magia.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Controls */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Step 1: Venue */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm">1</span>
              Selecciona el lugar
            </h2>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {VENUES.map((venue) => (
                <button
                  key={venue.id}
                  onClick={() => setSelectedVenue(venue.id)}
                  className={`relative rounded-xl overflow-hidden border-2 transition-all aspect-video ${
                    selectedVenue === venue.id ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-transparent hover:border-stone-300'
                  }`}
                >
                  <img src={venue.url} alt={venue.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                    <span className="text-white text-xs font-medium">{venue.name}</span>
                  </div>
                </button>
              ))}
              
              <button
                onClick={() => {
                  setSelectedVenue('upload');
                  if (!uploadedVenue) venueInputRef.current?.click();
                }}
                className={`relative rounded-xl border-2 overflow-hidden flex flex-col items-center justify-center aspect-video transition-all ${
                  selectedVenue === 'upload' ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-dashed border-stone-300 hover:border-stone-400 text-stone-500 hover:bg-stone-50'
                }`}
              >
                {uploadedVenue ? (
                  <>
                    <img src={`data:${uploadedVenue.mimeType};base64,${uploadedVenue.data}`} className="w-full h-full object-cover" alt="Uploaded" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span 
                        className="text-white text-xs font-medium bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-sm" 
                        onClick={(e) => { e.stopPropagation(); venueInputRef.current?.click(); }}
                      >
                        Cambiar foto
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 mb-1" />
                    <span className="text-xs font-medium">Subir foto</span>
                  </>
                )}
              </button>
              <input 
                type="file" 
                ref={venueInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  handleFileUpload(e, setUploadedVenue);
                  setSelectedVenue('upload');
                }}
              />
            </div>
          </section>

          {/* Step 2: Decoration */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm">2</span>
              Añade la decoración
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Tipo de decoración</label>
                <select
                  value={selectedDecoration}
                  onChange={(e) => setSelectedDecoration(e.target.value)}
                  className="w-full rounded-lg border-stone-300 border p-2.5 text-stone-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  {DECORATIONS.map((dec) => (
                    <option key={dec.id} value={dec.id}>{dec.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Temática del evento (Opcional)
                </label>
                <select
                  value={selectedTheme}
                  onChange={(e) => setSelectedTheme(e.target.value)}
                  className="w-full rounded-lg border-stone-300 border p-2.5 text-stone-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  {THEMES.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Color principal (Opcional)
                </label>
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full rounded-lg border-stone-300 border p-2.5 text-stone-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  {COLORS.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Foto de referencia (Opcional)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => decorationInputRef.current?.click()}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <ImageIcon className="w-4 h-4" />
                    {uploadedDecoration ? 'Cambiar foto' : 'Subir foto de decoración'}
                  </button>
                  {uploadedDecoration && (
                    <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                      ✓ Foto cargada
                    </span>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={decorationInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setUploadedDecoration)}
                />
                <p className="text-xs text-stone-500 mt-1">
                  Sube una foto si quieres que la IA se base en un objeto específico.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Detalles adicionales (Texto)
                </label>
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Ej. 'Globos en el techo', 'Un pastel grande en el centro de la mesa'..."
                  className="w-full rounded-lg border-stone-300 border p-3 text-stone-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none min-h-[80px] resize-none"
                />
              </div>

            </div>
          </section>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || (selectedVenue === 'upload' && !uploadedVenue)}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-2xl font-semibold text-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Generando magia...
              </>
            ) : (
              <>
                <Wand2 className="w-6 h-6" />
                ¡Decorar ahora!
              </>
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Right Column: Preview & Result */}
        <div className="lg:col-span-7">
          <div className="bg-white p-2 rounded-3xl shadow-sm border border-stone-100 sticky top-6">
            <div className="aspect-[4/3] bg-stone-100 rounded-2xl overflow-hidden relative flex items-center justify-center p-2">
              {generatedImage ? (
                <img 
                  src={generatedImage} 
                  alt="Resultado generado" 
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  {selectedVenue === 'upload' && uploadedVenue ? (
                    <div className="relative inline-block max-w-full max-h-full">
                      <img 
                        src={`data:${uploadedVenue.mimeType};base64,${uploadedVenue.data}`} 
                        alt="Lugar subido" 
                        className="max-w-full max-h-full block cursor-crosshair rounded-lg shadow-sm"
                        onClick={handleImageClick}
                      />
                      {targetPosition && (
                        <div className="absolute w-8 h-8 -ml-4 -mt-4 pointer-events-none" style={{ left: `${targetPosition.x}%`, top: `${targetPosition.y}%` }}>
                          <div className="w-full h-full border-2 border-indigo-600 rounded-full animate-ping absolute opacity-75"></div>
                          <div className="w-full h-full border-2 border-white bg-indigo-600 rounded-full relative flex items-center justify-center shadow-lg">
                            <Target className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : selectedVenue !== 'upload' ? (
                    <div className="relative inline-block max-w-full max-h-full">
                      <img 
                        src={VENUES.find(v => v.id === selectedVenue)?.url} 
                        alt="Lugar seleccionado" 
                        className="max-w-full max-h-full block cursor-crosshair rounded-lg shadow-sm"
                        referrerPolicy="no-referrer"
                        onClick={handleImageClick}
                      />
                      {targetPosition && (
                        <div className="absolute w-8 h-8 -ml-4 -mt-4 pointer-events-none" style={{ left: `${targetPosition.x}%`, top: `${targetPosition.y}%` }}>
                          <div className="w-full h-full border-2 border-indigo-600 rounded-full animate-ping absolute opacity-75"></div>
                          <div className="w-full h-full border-2 border-white bg-indigo-600 rounded-full relative flex items-center justify-center shadow-lg">
                            <Target className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-stone-400 flex flex-col items-center">
                      <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
                      <p>Sube una foto del lugar para comenzar</p>
                    </div>
                  )}
                  
                  {!isGenerating && (
                    <div className="absolute top-4 left-0 right-0 flex justify-center pointer-events-none">
                      <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-stone-700 text-sm font-medium shadow-sm border border-white/20 pointer-events-auto flex items-center gap-2">
                        {targetPosition ? 'Posición seleccionada' : 'Haz clic en la imagen para elegir la posición'}
                        {targetPosition && (
                          <button 
                            onClick={() => setTargetPosition(null)}
                            className="ml-2 text-red-500 hover:text-red-700 font-bold px-2 py-0.5 rounded hover:bg-red-50 transition-colors"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {isGenerating && (
                <div className="absolute inset-0 bg-stone-900/20 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-12 h-12 animate-spin mb-4" />
                  <p className="font-medium text-lg shadow-black drop-shadow-md">Añadiendo decoraciones...</p>
                  <p className="text-sm opacity-80 mt-1 shadow-black drop-shadow-md">Esto puede tomar unos segundos</p>
                </div>
              )}
            </div>
            
            {generatedImage && (
              <div className="p-4 flex justify-between items-center bg-stone-50 mt-2 rounded-xl">
                <p className="text-sm text-stone-600 font-medium">¡Tu fiesta está lista!</p>
                <button 
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = generatedImage;
                    a.download = 'party-decoration.png';
                    a.click();
                  }}
                  className="px-4 py-2 bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                >
                  Descargar imagen
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button type="button" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition-colors shadow-sm">
          Agregar a evento
        </button>
      </div>
    </div>
  );
}
