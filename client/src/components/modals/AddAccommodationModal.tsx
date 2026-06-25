import { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=800",
  "https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=800",
];

interface Props { open: boolean; onOpenChange: (v: boolean) => void; onAdd: (data: any) => void; }

export default function AddAccommodationModal({ open, onOpenChange, onAdd }: Props) {
  const [form, setForm] = useState({ title: "", location: "", price: "", description: "", civic_points: "10" });
  const [images, setImages] = useState<string[]>([]);
  const [imgInput, setImgInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  function addImage() {
    if (imgInput.trim()) { setImages(p => [...p, imgInput.trim()]); setImgInput(""); }
  }
  function removeImage(i: number) { setImages(p => p.filter((_, idx) => idx !== i)); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.location || !form.price || !form.description) {
      setError("Preencha todos os campos obrigatórios."); return;
    }
    setLoading(true); setError("");
    // Preenche com placeholders se tiver menos de 3 fotos
    let finalImages = [...images];
    while (finalImages.length < 3) finalImages.push(PLACEHOLDER_IMAGES[finalImages.length % PLACEHOLDER_IMAGES.length]);
    try {
      await onAdd({ ...form, price: parseFloat(form.price), civic_points: parseInt(form.civic_points), images: finalImages });
      setForm({ title: "", location: "", price: "", description: "", civic_points: "10" });
      setImages([]);
    } catch (err: any) { setError(err?.response?.data?.error || "Erro ao adicionar"); }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="font-bold text-xl text-gray-800">Nova Acomodação</h2>
          <button onClick={() => onOpenChange(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm">{error}</div>}
          {[
            { label: "Título*", key: "title", placeholder: "Ex: Chalé na Lagoa" },
            { label: "Localização*", key: "location", placeholder: "Ex: Lagoa da Conceição, Florianópolis" },
            { label: "Preço por noite (R$)*", key: "price", placeholder: "Ex: 200", type: "number" },
            { label: "Pontos Cívicos", key: "civic_points", placeholder: "10", type: "number" },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input type={f.type || "text"} value={(form as any)[f.key]} placeholder={f.placeholder}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição*</label>
            <textarea value={form.description} placeholder="Descreva a acomodação..."
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fotos (URLs) <span className="text-gray-400 text-xs">— mínimo 5 para aprovação automática</span>
            </label>
            <div className="flex gap-2 mb-2">
              <input value={imgInput} onChange={e => setImgInput(e.target.value)} placeholder="https://..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addImage())} />
              <button type="button" onClick={addImage} className="px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {images.length > 0 && (
              <div className="space-y-1">
                {images.map((img, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5">
                    <img src={img} className="w-8 h-8 object-cover rounded" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGES[0]; }} />
                    <span className="text-xs text-gray-600 truncate flex-1">{img}</span>
                    <button type="button" onClick={() => removeImage(i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-400 mt-1">{images.length} foto(s) adicionada(s). {images.length < 3 ? "Fotos placeholder serão usadas automaticamente." : images.length < 5 ? `Adicione ${5 - images.length} mais para aprovação automática.` : "✓ Mínimo atingido!"}</p>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold rounded-xl transition-colors mt-2">
            {loading ? "Enviando..." : "Enviar para Aprovação"}
          </button>
        </form>
      </div>
    </div>
  );
}
