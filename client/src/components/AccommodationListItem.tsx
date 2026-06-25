import { Heart, MapPin, Star, Award, Trash2 } from "lucide-react";

const PLACEHOLDERS = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=400",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400",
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

export default function AccommodationListItem({ accommodation, isFavorite, onToggleFavorite, onRemove, onClick }: Props) {
  const img = accommodation.images?.[0] || PLACEHOLDERS[parseInt(accommodation.id?.slice(-1) || "0", 16) % PLACEHOLDERS.length];

  return (
    <div onClick={onClick} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex">
      <div className="relative w-40 flex-shrink-0">
        <img src={img} alt={accommodation.title} className="w-full h-full object-cover"
          onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDERS[0]; }} />
        <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <Award className="w-3 h-3" />+{accommodation.civic_points}
        </div>
      </div>
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          <h3 className="font-bold text-gray-800 text-lg">{accommodation.title}</h3>
          <div className="flex items-center gap-1 text-gray-500 text-sm mb-1">
            <MapPin className="w-3.5 h-3.5 text-orange-500" /><span>{accommodation.location}</span>
          </div>
          {accommodation.description && <p className="text-gray-500 text-sm line-clamp-2">{accommodation.description}</p>}
        </div>
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="text-orange-600 font-bold text-lg">R$ {Number(accommodation.price).toFixed(0)}</span>
            <span className="text-gray-400 text-sm">/noite</span>
          </div>
          <div className="flex items-center gap-2">
            {accommodation.rating && (
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{Number(accommodation.rating).toFixed(1)}</span>
              </div>
            )}
            {onRemove && (
              <button onClick={e => { e.stopPropagation(); onRemove(); }}
                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={e => { e.stopPropagation(); onToggleFavorite?.(); }}
              className="p-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-500"}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
