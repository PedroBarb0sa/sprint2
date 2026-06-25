import { useState } from "react";
import { Heart, MapPin, Star, Award, Trash2 } from "lucide-react";

const PLACEHOLDERS = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=600",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600",
];

interface Accommodation {
  id: string; title: string; location: string; price: number;
  civic_points: number; description?: string; rating?: number; images?: string[];
}
interface Props {
  accommodation: Accommodation;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onRemove?: () => void;
  onClick?: () => void;
}

export default function AccommodationCard({ accommodation, isFavorite, onToggleFavorite, onRemove, onClick }: Props) {
  const [imgIdx, setImgIdx] = useState(0);
  const images = accommodation.images && accommodation.images.length > 0
    ? accommodation.images
    : [PLACEHOLDERS[parseInt(accommodation.id?.slice(-1) || "0", 16) % PLACEHOLDERS.length]];

  return (
    <div onClick={onClick} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group">
      <div className="relative h-52 overflow-hidden">
        <img src={images[imgIdx]} alt={accommodation.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDERS[0]; }} />
        {images.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
            {images.map((_, i) => (
              <button key={i} onClick={e => { e.stopPropagation(); setImgIdx(i); }}
                className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? "bg-white scale-125" : "bg-white/60"}`} />
            ))}
          </div>
        )}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {onRemove && (
            <button onClick={e => { e.stopPropagation(); onRemove(); }}
              className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button onClick={e => { e.stopPropagation(); onToggleFavorite?.(); }}
            className="bg-white/90 hover:bg-white p-1.5 rounded-full shadow transition-colors">
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"}`} />
          </button>
        </div>
        <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <Award className="w-3 h-3" /> +{accommodation.civic_points}pts
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-800 text-lg mb-1 truncate">{accommodation.title}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
          <MapPin className="w-4 h-4 text-orange-500" /><span>{accommodation.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-orange-600 font-bold text-xl">R$ {Number(accommodation.price).toFixed(0)}</span>
            <span className="text-gray-400 text-sm">/noite</span>
          </div>
          {accommodation.rating && (
            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-semibold text-gray-700">{Number(accommodation.rating).toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
