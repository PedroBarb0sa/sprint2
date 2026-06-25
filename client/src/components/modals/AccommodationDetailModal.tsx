import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, Star, Heart, Award, User, Send } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const API = "/api";

interface Accommodation {
  id: string; title: string; location: string; price: number;
  civic_points: number; description?: string; rating?: number;
  images?: string[]; owner_name?: string;
}
interface Review {
  id: string; user_id: string; rating: number; comment: string;
  createdAt: string; user_name?: string; user_avatar?: string;
}
interface Props {
  accommodation: Accommodation;
  onClose: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const PLACEHOLDERS = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=800",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
];

export default function AccommodationDetailModal({ accommodation, onClose, isFavorite, onToggleFavorite }: Props) {
  const { user } = useAuth();
  const [imgIdx, setImgIdx] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const images = accommodation.images && accommodation.images.length > 0
    ? accommodation.images : PLACEHOLDERS.slice(0, 3);

  useEffect(() => { fetchReviews(); }, [accommodation.id]);

  async function fetchReviews() {
    try {
      const res = await axios.get(`${API}/reviews/${accommodation.id}`);
      setReviews(res.data.data || []);
    } catch {}
  }

  async function submitReview() {
    if (!user || newRating === 0 || !comment.trim()) return;
    setSubmitting(true);
    try {
      await axios.post(`${API}/reviews`, { accommodation_id: accommodation.id, rating: newRating, comment });
      setComment(""); setNewRating(0);
      fetchReviews();
    } catch {}
    setSubmitting(false);
  }

  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  const prevImg = () => setImgIdx(i => (i - 1 + images.length) % images.length);
  const nextImg = () => setImgIdx(i => (i + 1) % images.length);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-xl text-gray-800 truncate">{accommodation.title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Carrossel */}
        <div className="relative h-64 bg-gray-100">
          <img src={images[imgIdx]} alt={`Foto ${imgIdx + 1}`}
            className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDERS[0]; }} />
          {images.length > 1 && (<>
            <button onClick={prevImg} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextImg} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {images.map((_, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${i === imgIdx ? "bg-white scale-125" : "bg-white/50"}`} />
              ))}
            </div>
          </>)}
          <button onClick={onToggleFavorite}
            className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow hover:bg-white transition-colors">
            <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"}`} />
          </button>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 px-6 py-3 overflow-x-auto">
            {images.map((img, i) => (
              <img key={i} src={img} onClick={() => setImgIdx(i)}
                className={`w-16 h-12 object-cover rounded-lg cursor-pointer flex-shrink-0 transition-all ${i === imgIdx ? "ring-2 ring-orange-500" : "opacity-60 hover:opacity-100"}`}
                onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDERS[0]; }} />
            ))}
          </div>
        )}

        {/* Info */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4 text-orange-500" /><span>{accommodation.location}</span>
            </div>
            <div className="flex items-center gap-3">
              {avgRating && (
                <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-sm">{avgRating.toFixed(1)}</span>
                  <span className="text-gray-400 text-xs">({reviews.length})</span>
                </div>
              )}
              <div className="flex items-center gap-1 bg-orange-50 px-3 py-1 rounded-full">
                <Award className="w-4 h-4 text-orange-500" />
                <span className="text-orange-600 font-semibold text-sm">+{accommodation.civic_points}pts</span>
              </div>
            </div>
          </div>

          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-3xl font-bold text-orange-600">R$ {Number(accommodation.price).toFixed(0)}</span>
            <span className="text-gray-500">/noite</span>
          </div>

          {accommodation.description && (
            <p className="text-gray-600 leading-relaxed mb-4">{accommodation.description}</p>
          )}

          {accommodation.owner_name && (
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 pb-4 border-b">
              <User className="w-4 h-4" />
              <span>Anunciado por <strong>{accommodation.owner_name}</strong></span>
            </div>
          )}

          {/* Avaliações */}
          <div>
            <h3 className="font-bold text-gray-800 text-lg mb-4">
              Avaliações {reviews.length > 0 && <span className="text-gray-400 font-normal text-sm">({reviews.length})</span>}
            </h3>

            {reviews.length === 0 && <p className="text-gray-400 text-sm mb-4">Ainda sem avaliações. Seja o primeiro!</p>}

            <div className="space-y-4 mb-6">
              {reviews.map(r => (
                <div key={r.id} className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800 text-sm">{r.user_name || "Usuário"}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{r.comment}</p>
                  </div>
                </div>
              ))}
            </div>

            {user ? (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-semibold text-gray-700 mb-3">Deixe sua avaliação</p>
                <div className="flex gap-1 mb-3">
                  {[1,2,3,4,5].map(s => (
                    <button key={s}
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setNewRating(s)}>
                      <Star className={`w-7 h-7 transition-colors ${s <= (hoverRating || newRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                    </button>
                  ))}
                </div>
                <textarea value={comment} onChange={e => setComment(e.target.value)}
                  placeholder="Conte sua experiência..."
                  rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 mb-3 resize-none" />
                <button onClick={submitReview} disabled={submitting || newRating === 0 || !comment.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-200 text-white rounded-lg text-sm font-medium transition-colors">
                  <Send className="w-4 h-4" />
                  {submitting ? "Enviando..." : "Enviar avaliação"}
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-3">Faça login para deixar uma avaliação.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
